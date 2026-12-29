import type { EncounterRbacPermissions } from "#/client/features/encounters/helpers/encounter-rbac.helper";
import type { AppFormSelectOption } from "#/client/shared/components/app-form";
import type { AuthenticatedStaffDto } from "#/shared/schemas/auth/auth-responses.schema";
import type {
	ServiceCatalogItemDto,
	ServicePriceDto,
} from "#/shared/schemas/core/core-responses.schema";
import type { EncounterActorRoleDto } from "#/shared/schemas/encounters/encounter-inputs.schema";
import { encounterActorRoleSchema } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type {
	EncounterListItemDto,
	EncounterVetSummaryDto,
} from "#/shared/schemas/encounters/encounter-responses.schema";
import type { PetPreventiveCategoryDto } from "#/shared/schemas/pets/pet-enums.schema";
import type {
	PetAllergyDto,
	VaccineSafetyAlertDto,
} from "#/shared/schemas/pets/pet-responses.schema";
import type { PharmacyStorageConditionDto } from "#/shared/schemas/pharmacy/pharmacy-enums.schema";
import type {
	PharmacyProductLotOptionDto,
	PharmacyProductWithStockDto,
} from "#/shared/schemas/pharmacy/pharmacy-responses.schema";

export interface CorePreventiveServiceOption {
	readonly serviceCatalogId: number;
	readonly serviceName: string;
	readonly categoryCode: string;
	readonly unitPrice: number | null;
}

export interface EncounterTabSafetyCapabilities {
	readonly isPetDeceased: boolean;
	readonly isClosed: boolean;
	readonly isCancelled: boolean;
	readonly isStandardWriteLocked: boolean;
	readonly canAddSafetyItem: boolean;
	readonly canConfirmSafetyClear: boolean;
	readonly canVerifyOrResolveSafetyItem: boolean;
	readonly canManageMedicalAlerts: boolean;
	readonly canPrepareVaccinePlan: boolean;
	readonly canSkipVaccinePlan: boolean;
	readonly canRecordVaccination: boolean;
	readonly canReportAdverseReactionNow: boolean;
}

export function resolveEncounterTabSafetyCapabilities(params: {
	encounter: EncounterListItemDto;
	petStatus?: string | null;
	permissions: EncounterRbacPermissions;
}): EncounterTabSafetyCapabilities {
	const isPetDeceased =
		params.encounter.petStatus === "DECEASED" ||
		params.petStatus === "DECEASED";
	const isClosed = params.encounter.encounterStatus === "CLOSED";
	const isCancelled = params.encounter.encounterStatus === "CANCELLED";
	const isStandardWriteLocked = isPetDeceased || isClosed || isCancelled;

	return {
		isPetDeceased,
		isClosed,
		isCancelled,
		isStandardWriteLocked,
		canAddSafetyItem:
			!isStandardWriteLocked && params.permissions.canWriteSafetySuspectedItems,
		canConfirmSafetyClear:
			!isStandardWriteLocked && params.permissions.canConfirmSafety,
		canVerifyOrResolveSafetyItem:
			!isStandardWriteLocked && params.permissions.canVerifyOrResolveSafetyItem,
		canManageMedicalAlerts:
			!isStandardWriteLocked && params.permissions.canManageMedicalAlerts,
		canPrepareVaccinePlan:
			!isStandardWriteLocked && params.permissions.canRecordVaccination,
		canSkipVaccinePlan:
			!isStandardWriteLocked && params.permissions.canSkipVaccinePlan,
		canRecordVaccination:
			!isStandardWriteLocked && params.permissions.canRecordVaccination,
		canReportAdverseReactionNow:
			!isPetDeceased &&
			!isCancelled &&
			params.permissions.canReportAdverseReaction,
	};
}

export function buildCorePreventiveServiceOptions(params: {
	catalogs: readonly ServiceCatalogItemDto[];
	prices: readonly ServicePriceDto[];
}): readonly CorePreventiveServiceOption[] {
	const activePriceByCatalogId = new Map<number, number>();
	for (const price of params.prices) {
		if (price.status === "ACTIVE") {
			activePriceByCatalogId.set(price.serviceCatalogId, price.unitPrice);
		}
	}

	return params.catalogs
		.filter(
			(
				item,
			): item is ServiceCatalogItemDto & {
				categoryCode: "VACCINATION" | "PREVENTIVE_CARE";
			} =>
				item.status === "ACTIVE" &&
				(item.categoryCode === "VACCINATION" ||
					item.categoryCode === "PREVENTIVE_CARE"),
		)
		.map((item) => ({
			serviceCatalogId: item.serviceCatalogId,
			serviceName: item.serviceName,
			categoryCode: item.categoryCode,
			unitPrice: activePriceByCatalogId.get(item.serviceCatalogId) ?? null,
		}));
}

export function suggestCoreServiceCatalogIdForVaccine(params: {
	services: readonly CorePreventiveServiceOption[];
	category: PetPreventiveCategoryDto;
	itemName: string;
}): string {
	const { services, category, itemName } = params;
	if (services.length === 0) return "";

	const normalizedName = itemName.trim().toLowerCase();
	if (normalizedName.includes("พิษสุนัขบ้า") || normalizedName.includes("rabies")) {
		const rabiesService = services.find((svc) =>
			svc.serviceName.toLowerCase().includes("พิษสุนัขบ้า"),
		);
		if (rabiesService) return String(rabiesService.serviceCatalogId);
	}

	if (normalizedName.includes("แมว") || normalizedName.includes("fvrcp")) {
		const catService = services.find((svc) => svc.serviceName.includes("แมว"));
		if (catService) return String(catService.serviceCatalogId);
	}

	if (category === "VACCINE") {
		const vaccineService = services.find(
			(svc) => svc.categoryCode === "VACCINATION",
		);
		if (vaccineService) return String(vaccineService.serviceCatalogId);
	}

	const preventiveService = services.find(
		(svc) => svc.categoryCode === "PREVENTIVE_CARE",
	);
	if (preventiveService) return String(preventiveService.serviceCatalogId);

	return String(services[0].serviceCatalogId);
}

export function computeSuggestedNextVaccineDate(params: {
	administeredDate: string;
	category: PetPreventiveCategoryDto;
	doseSequence?: string | null;
}): string {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(params.administeredDate);
	if (!match) return params.administeredDate;

	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	const base = new Date(Date.UTC(year, month - 1, day));

	let deltaDays = 365;
	if (params.category === "PARASITE_CONTROL") {
		deltaDays = 30;
	} else if (params.category === "DEWORMING") {
		deltaDays = 90;
	} else if (
		params.doseSequence &&
		(params.doseSequence.includes("1") || params.doseSequence.includes("2"))
	) {
		deltaDays = 28;
	}

	const next = new Date(base.getTime() + deltaDays * 24 * 60 * 60 * 1000);
	const y = String(next.getUTCFullYear()).padStart(4, "0");
	const m = String(next.getUTCMonth() + 1).padStart(2, "0");
	const d = String(next.getUTCDate()).padStart(2, "0");
	return `${y}-${m}-${d}`;
}

export function formatBahtAmount(amount: number | null): string {
	if (amount === null) return "ยังไม่ตั้งราคา";
	return `${amount.toLocaleString("th-TH", {
		minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
		maximumFractionDigits: 2,
	})} บาท`;
}

export function resolveEncounterSafetyActor(params: {
	currentStaff: AuthenticatedStaffDto | null;
	permissions: EncounterRbacPermissions;
	fallbackVetId: number;
}): {
	readonly actorStaffId: number;
	readonly actorRole: EncounterActorRoleDto;
} {
	const actorStaffId = params.currentStaff?.staffId ?? params.fallbackVetId;
	const parsedRole = encounterActorRoleSchema.safeParse(
		params.currentStaff?.role,
	);
	const actorRole: EncounterActorRoleDto = parsedRole.success
		? parsedRole.data
		: params.permissions.mustAssignSupervisingVetForVaccine
			? "VET_ASSISTANT"
			: params.permissions.canConfirmSafety
				? "VETERINARIAN"
				: "RECEPTIONIST";

	return {
		actorStaffId,
		actorRole,
	};
}

export function formatPharmacyStorageConditionLabel(
	storageCondition: PharmacyStorageConditionDto,
): string {
	if (storageCondition === "REFRIGERATED_2_8C") {
		return "แช่เย็น 2–8 °C";
	}
	if (storageCondition === "CONTROLLED_DRUG") {
		return "ยาควบคุมพิเศษ";
	}
	return "อุณหภูมิห้อง";
}

export function formatPharmacyQuantity(qty: number): string {
	return (Math.round(qty * 1000) / 1000).toLocaleString("th-TH", {
		maximumFractionDigits: 3,
	});
}

export function inferPreventiveCategoryFromProduct(
	product: PharmacyProductWithStockDto,
): PetPreventiveCategoryDto {
	if (product.productCategory === "VACCINE") {
		return "VACCINE";
	}
	const combined =
		`${product.productName} ${product.genericName ?? ""}`.toLowerCase();
	if (
		combined.includes("ถ่ายพยาธิ") ||
		combined.includes("drontal") ||
		combined.includes("praziquantel")
	) {
		return "DEWORMING";
	}
	return "PARASITE_CONTROL";
}

export function buildSuggestedTargetDiseasesFromProduct(
	product: PharmacyProductWithStockDto,
): string {
	const text =
		`${product.productName} ${product.genericName ?? ""}`.toLowerCase();
	if (text.includes("rabies") || text.includes("พิษสุนัขบ้า")) {
		return "โรคพิษสุนัขบ้า";
	}
	if (
		text.includes("dhpp") ||
		text.includes("5/l4") ||
		text.includes("5 โรค")
	) {
		return "ไข้หัดสุนัข ตับอักเสบ ลำไส้อักเสบ พาราอินฟลูเอนซา เลปโตสไปโรซิส";
	}
	if (text.includes("bordetella") || text.includes("nobivac kc")) {
		return "โรคหลอดลมอักเสบติดต่อในสุนัข";
	}
	if (text.includes("felv") || text.includes("ลิวคีเมีย")) {
		return "โรคลิวคีเมียในแมว";
	}
	if (text.includes("felocell") || text.includes("fvrcp")) {
		return "ไข้หัดแมว หวัดแมว คาลิไซไวรัส และคลามีเดีย";
	}
	if (text.includes("drontal")) {
		return "พยาธิตัวกลม พยาธิปากขอ พยาธิแส้ม้า พยาธิตัวตืด";
	}
	if (text.includes("nexgard") || text.includes("revolution")) {
		return "เห็บ หมัด ไรขี้เรื้อน และพยาธิหนอนหัวใจ";
	}
	if (text.includes("ivermectin")) {
		return "ไรหู ไรขี้เรื้อน และพยาธิภายในสัตว์เล็ก";
	}
	return product.genericName ?? product.productName;
}

export function evaluatePharmacyLotsForDate(params: {
	lots: readonly PharmacyProductLotOptionDto[];
	productId: number;
	asOfDate: string;
}): readonly PharmacyProductLotOptionDto[] {
	const matching = params.lots.filter(
		(lot) => lot.productId === params.productId,
	);

	const assessed = matching.map((lot) => {
		if (lot.lotStatus === "QUARANTINED") {
			return {
				...lot,
				isUsable: false,
				isFefoRecommended: false,
				unavailableReason: "กักกันห้ามใช้",
			};
		}
		if (
			lot.lotStatus === "EXPIRED" ||
			(lot.expiryDate !== null && lot.expiryDate < params.asOfDate)
		) {
			return {
				...lot,
				isUsable: false,
				isFefoRecommended: false,
				unavailableReason: "หมดอายุแล้ว",
			};
		}
		if (lot.lotStatus === "DEPLETED" || lot.qtyOnHand <= 0) {
			return {
				...lot,
				isUsable: false,
				isFefoRecommended: false,
				unavailableReason: "หมดสต็อก",
			};
		}
		return {
			...lot,
			isUsable: true,
			isFefoRecommended: false,
			unavailableReason: null,
		};
	});

	const sorted = [...assessed].sort((left, right) => {
		if (left.isUsable !== right.isUsable) {
			return left.isUsable ? -1 : 1;
		}
		if (left.expiryDate !== right.expiryDate) {
			if (left.expiryDate === null) return 1;
			if (right.expiryDate === null) return -1;
			return left.expiryDate.localeCompare(right.expiryDate);
		}
		return left.receivedAt.localeCompare(right.receivedAt);
	});

	let assignedRecommended = false;
	return sorted.map((lot) => {
		if (lot.isUsable && !assignedRecommended) {
			assignedRecommended = true;
			return {
				...lot,
				isFefoRecommended: true,
			};
		}
		return lot;
	});
}

export interface VaccineSafetyMatchWarning {
	readonly key: string;
	readonly level: "exact" | "vaccine_class";
	readonly title: string;
	readonly summary: string;
}

const GENERIC_SAFETY_STOP_WORDS = new Set([
	"วัคซีน",
	"ป้องกัน",
	"สำหรับ",
	"ในคลินิก",
	"สุนัข",
	"แมว",
	"และ",
	"โรค",
	"ยา",
	"เม็ด",
	"ฉีด",
	"ขนาด",
	"ขนาดกลาง",
	"สัตว์เล็ก",
	"vaccine",
	"vaccination",
	"for",
	"dogs",
	"cats",
	"and",
]);

function extractSafetyTokens(text: string): string[] {
	return text
		.toLowerCase()
		.split(/[\s(),/+\-–—.:;]+/)
		.map((token) => token.trim())
		.filter(
			(token) => token.length >= 3 && !GENERIC_SAFETY_STOP_WORDS.has(token),
		);
}

function hasSafetyTokenOverlap(
	candidateTokens: readonly string[],
	recordText: string,
): boolean {
	if (candidateTokens.length === 0) return false;
	const normalizedRecord = recordText.toLowerCase();
	return candidateTokens.some((token) => normalizedRecord.includes(token));
}

export function buildVetSelectOptionsAndDefault(params: {
	availableVets: readonly EncounterVetSummaryDto[];
	fallbackVetId: number;
}): {
	readonly vetSelectOptions: readonly AppFormSelectOption[];
	readonly defaultVetId: string;
} {
	const vetSelectOptions = params.availableVets.map((vet) => ({
		value: String(vet.veterinarianId),
		label: vet.fullName,
	}));
	const hasFallbackVet = params.availableVets.some(
		(vet) => vet.veterinarianId === params.fallbackVetId,
	);
	const defaultVetId = hasFallbackVet
		? String(params.fallbackVetId)
		: params.availableVets[0]
			? String(params.availableVets[0].veterinarianId)
			: "";

	return {
		vetSelectOptions,
		defaultVetId,
	};
}

export function findMatchingVaccineSafetyWarnings(params: {
	productId?: number | null;
	itemName: string;
	productName?: string | null;
	genericName?: string | null;
	category: PetPreventiveCategoryDto;
	allergies: readonly PetAllergyDto[];
	vaccineAlerts: readonly VaccineSafetyAlertDto[];
}): readonly VaccineSafetyMatchWarning[] {
	const candidateText = [
		params.itemName,
		params.productName ?? "",
		params.genericName ?? "",
	]
		.join(" ")
		.trim();
	const candidateTokens = extractSafetyTokens(candidateText);

	const warnings: VaccineSafetyMatchWarning[] = [];
	const seenNormalizedNames = new Set<string>();

	for (const alert of params.vaccineAlerts) {
		const isMatch = hasSafetyTokenOverlap(candidateTokens, alert.vaccineName);
		if (!isMatch) continue;
		const key = alert.vaccineName.trim().toLowerCase();
		seenNormalizedNames.add(key);
		warnings.push({
			key: `vaccine-alert-${alert.alertId}`,
			level: "exact",
			title: `พบประวัติอาการไม่พึงประสงค์ตรงกับรายการนี้: ${alert.vaccineName}`,
			summary: alert.reactionSummary,
		});
	}

	const activeAllergies = params.allergies.filter(
		(item) =>
			item.verificationStatus === "CONFIRMED" ||
			item.verificationStatus === "SUSPECTED",
	);

	for (const allergy of activeAllergies) {
		const isProductIdMatch =
			params.productId != null &&
			allergy.productId != null &&
			allergy.productId === params.productId;
		const haystack = `${allergy.allergenName} ${allergy.relatedProductName ?? ""}`;
		const isExact =
			isProductIdMatch || hasSafetyTokenOverlap(candidateTokens, haystack);
		const normalizedKey = allergy.allergenName.trim().toLowerCase();

		if (isExact) {
			if (seenNormalizedNames.has(normalizedKey)) continue;
			seenNormalizedNames.add(normalizedKey);
			warnings.push({
				key: `allergy-${allergy.allergyId}`,
				level: "exact",
				title: `พบประวัติแพ้ตรงกับรายการที่เลือก: ${allergy.allergenName}`,
				summary: allergy.notes
					? `${allergy.reactionDescription} (${allergy.notes})`
					: allergy.reactionDescription,
			});
			continue;
		}

		if (
			params.category === "VACCINE" &&
			allergy.allergyType === "VACCINE" &&
			!seenNormalizedNames.has(normalizedKey)
		) {
			seenNormalizedNames.add(normalizedKey);
			warnings.push({
				key: `allergy-class-${allergy.allergyId}`,
				level: "vaccine_class",
				title: `สัตว์เคยมีประวัติแพ้วัคซีน: ${allergy.allergenName}`,
				summary: `ควรประเมินความเสี่ยงและเฝ้าระวังหลังฉีดอย่างใกล้ชิด (${allergy.reactionDescription})`,
			});
		}
	}

	return warnings;
}
