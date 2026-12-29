import type { EncounterRbacPermissions } from "#/client/features/encounters/helpers/encounter-rbac.helper";
import {
	formatBahtAmount,
	formatPharmacyQuantity,
	formatPharmacyStorageConditionLabel,
} from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import type {
	ServiceCatalogItemDto,
	ServicePriceDto,
} from "#/shared/schemas/core/core-responses.schema";
import type {
	EncounterInClinicMedicationStatusDto,
	EncounterPrescriptionItemStatusDto,
	EncounterPrescriptionStatusDto,
} from "#/shared/schemas/encounters/encounter-enums.schema";
import type {
	EncounterLinkedServiceChargeDto,
	EncounterListItemDto,
} from "#/shared/schemas/encounters/encounter-responses.schema";
import type {
	PetAllergyDto,
	PetChronicConditionDto,
	PetMedicalAlertDto,
} from "#/shared/schemas/pets/pet-responses.schema";
import type { PharmacyProductCategoryDto } from "#/shared/schemas/pharmacy/pharmacy-enums.schema";
import type { PharmacyProductWithStockDto } from "#/shared/schemas/pharmacy/pharmacy-responses.schema";

export type EncounterTabMedicationsBadgeTone =
	| "success"
	| "warning"
	| "negative"
	| "info"
	| "ghost";

export interface EncounterTabMedicationsCapabilities {
	readonly isPetDeceased: boolean;
	readonly isClosed: boolean;
	readonly isCancelled: boolean;
	readonly isVetAssistantReadOnly: boolean;
	readonly isStandardWriteLocked: boolean;
	readonly canManageOrders: boolean;
	readonly canNavigatePharmacyQueue: boolean;
}

export function resolveEncounterTabMedicationsCapabilities(params: {
	encounter: EncounterListItemDto;
	petStatus?: string | null;
	permissions: EncounterRbacPermissions;
}): EncounterTabMedicationsCapabilities {
	const isPetDeceased =
		params.encounter.petStatus === "DECEASED" ||
		params.petStatus === "DECEASED";
	const isClosed = params.encounter.encounterStatus === "CLOSED";
	const isCancelled = params.encounter.encounterStatus === "CANCELLED";
	const isStandardWriteLocked = isPetDeceased || isClosed || isCancelled;
	const isVetAssistantReadOnly =
		!params.permissions.canManageTab3Orders &&
		params.permissions.canViewEncounterDetail;

	return {
		isPetDeceased,
		isClosed,
		isCancelled,
		isVetAssistantReadOnly,
		isStandardWriteLocked,
		canManageOrders:
			!isStandardWriteLocked && params.permissions.canManageTab3Orders,
		canNavigatePharmacyQueue: params.permissions.canViewEncounterDetail,
	};
}

export interface ClinicServiceCatalogOption {
	readonly serviceCatalogId: number;
	readonly key: string;
	readonly serviceName: string;
	readonly categoryCode: string;
	readonly categoryLabel: string;
	readonly unitPrice: number;
}

const SERVICE_CATEGORY_PRIORITY: Readonly<Record<string, number>> = {
	CONSULTATION: 0,
	MEDICAL_TREATMENT: 1,
	WOUND_CARE: 2,
	HEALTH_CHECK: 3,
	OTHER_SERVICES: 4,
	PREVENTIVE_CARE: 5,
	DENTAL: 6,
};

const SERVICE_CATEGORY_THAI_LABEL: Readonly<Record<string, string>> = {
	CONSULTATION: "ตรวจรักษาทั่วไป",
	MEDICAL_TREATMENT: "หัตถการและให้สารน้ำ",
	WOUND_CARE: "ทำแผลและดูแลแผล",
	HEALTH_CHECK: "ตรวจสุขภาพ",
	OTHER_SERVICES: "บริการคลินิกทั่วไป",
	PREVENTIVE_CARE: "ป้องกันโรค",
	DENTAL: "ทันตกรรม",
};

export function buildClinicServiceCatalogOptions(params: {
	catalogs: readonly ServiceCatalogItemDto[];
	prices: readonly ServicePriceDto[];
}): readonly ClinicServiceCatalogOption[] {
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
				categoryCode: NonNullable<ServiceCatalogItemDto["categoryCode"]>;
			} =>
				item.status === "ACTIVE" &&
				item.categoryCode !== null &&
				Object.hasOwn(SERVICE_CATEGORY_PRIORITY, item.categoryCode),
		)
		.sort((left, right) => {
			const priorityDiff =
				(SERVICE_CATEGORY_PRIORITY[left.categoryCode] ?? 99) -
				(SERVICE_CATEGORY_PRIORITY[right.categoryCode] ?? 99);
			if (priorityDiff !== 0) return priorityDiff;
			return left.serviceCatalogId - right.serviceCatalogId;
		})
		.map((item) => ({
			serviceCatalogId: item.serviceCatalogId,
			key: String(item.serviceCatalogId),
			serviceName: item.serviceName,
			categoryCode: item.categoryCode,
			categoryLabel:
				SERVICE_CATEGORY_THAI_LABEL[item.categoryCode] ?? "บริการคลินิก",
			unitPrice: activePriceByCatalogId.get(item.serviceCatalogId) ?? 0,
		}));
}

export interface PharmacyMedicationOption {
	readonly productId: number;
	readonly key: string;
	readonly productCode: string;
	readonly productName: string;
	readonly genericName: string | null;
	readonly productCategory: PharmacyProductCategoryDto;
	readonly categoryLabel: string;
	readonly baseUnit: string;
	readonly sellingPrice: number;
	readonly usableQtyOnHand: number;
	readonly isLowStock: boolean;
	readonly storageLabel: string;
	readonly requiresPrescription: boolean;
	readonly defaultBillableForInClinic: boolean;
}

const PRODUCT_CATEGORY_LABEL_MAP: Readonly<
	Record<PharmacyProductCategoryDto, string>
> = {
	MEDICATION: "ยารักษาโรค",
	VACCINE: "วัคซีน",
	MEDICAL_SUPPLY: "เวชภัณฑ์สิ้นเปลือง",
	CONSUMABLE: "วัสดุสิ้นเปลือง",
	RETAIL_OTC: "สินค้าจำหน่ายหน้าร้าน",
};

export function formatPharmacyProductCategoryLabel(
	category: PharmacyProductCategoryDto,
): string {
	return PRODUCT_CATEGORY_LABEL_MAP[category];
}

export function buildPharmacyMedicationOptions(params: {
	products: readonly PharmacyProductWithStockDto[];
	mode: "IN_CLINIC" | "PRESCRIPTION";
}): readonly PharmacyMedicationOption[] {
	const allowedCategories =
		params.mode === "PRESCRIPTION"
			? new Set<PharmacyProductCategoryDto>(["MEDICATION", "MEDICAL_SUPPLY"])
			: new Set<PharmacyProductCategoryDto>([
					"MEDICATION",
					"MEDICAL_SUPPLY",
					"CONSUMABLE",
				]);

	return params.products
		.filter(
			(item) =>
				item.status === "ACTIVE" && allowedCategories.has(item.productCategory),
		)
		.sort((left, right) => {
			if (left.productCategory !== right.productCategory) {
				if (left.productCategory === "MEDICATION") return -1;
				if (right.productCategory === "MEDICATION") return 1;
			}
			const leftInStock = left.usableQtyOnHand > 0 ? 0 : 1;
			const rightInStock = right.usableQtyOnHand > 0 ? 0 : 1;
			if (leftInStock !== rightInStock) return leftInStock - rightInStock;
			return right.productId - left.productId;
		})
		.map((item) => ({
			productId: item.productId,
			key: String(item.productId),
			productCode: item.productCode,
			productName: item.productName,
			genericName: item.genericName,
			productCategory: item.productCategory,
			categoryLabel: formatPharmacyProductCategoryLabel(item.productCategory),
			baseUnit: item.baseUnit,
			sellingPrice: item.sellingPrice,
			usableQtyOnHand: item.usableQtyOnHand,
			isLowStock: item.isLowStock,
			storageLabel: formatPharmacyStorageConditionLabel(item.storageCondition),
			requiresPrescription: item.requiresPrescription,
			defaultBillableForInClinic: item.productCategory === "MEDICATION",
		}));
}

export interface MedicationSafetyWarningItem {
	readonly key: string;
	readonly tone: "negative" | "warning";
	readonly title: string;
	readonly detail: string;
}

export interface MedicationSafetyEvaluationResult {
	readonly clinicalAlerts: readonly MedicationSafetyWarningItem[];
	readonly stockWarnings: readonly MedicationSafetyWarningItem[];
}

const CROSS_CLASS_SYNONYMS: readonly (readonly string[])[] = [
	["amoxicillin", "ampicillin", "penicillin", "clavulan", "beta-lactam"],
	["cephalexin", "cefazolin", "cephalosporin"],
	["meloxicam", "carprofen", "ketoprofen", "nsaid", "nsaids"],
	["prednisolone", "dexamethasone", "steroid", "corticosteroid"],
];

const DRUG_SAFETY_STOP_WORDS = new Set([
	"tablet",
	"oral",
	"suspension",
	"solution",
	"injectable",
	"sterile",
	"with",
	"สำหรับ",
	"เม็ด",
	"ยาน้ำ",
	"ยาฉีด",
	"และ",
	"ทางเดินอาหาร",
	"ลดปวด",
	"อักเสบ",
]);

function tokenizeDrugText(text: string): string[] {
	const rawTokens = text
		.toLowerCase()
		.split(/[\s(),/+\-–—.:;]+/)
		.map((token) => token.trim())
		.filter((token) => token.length >= 3 && !DRUG_SAFETY_STOP_WORDS.has(token));

	const expanded = new Set(rawTokens);
	for (const group of CROSS_CLASS_SYNONYMS) {
		if (group.some((keyword) => text.toLowerCase().includes(keyword))) {
			for (const keyword of group) {
				expanded.add(keyword);
			}
		}
	}
	return [...expanded];
}

function hasAnyTokenInText(
	tokens: readonly string[],
	targetText: string,
): boolean {
	if (tokens.length === 0) return false;
	const lowerTarget = targetText.toLowerCase();
	return tokens.some((token) => lowerTarget.includes(token));
}

export function evaluateMedicationSafetyWarnings(params: {
	product: PharmacyMedicationOption | null;
	qtyRequested: number | null;
	allergies: readonly PetAllergyDto[];
	chronicConditions: readonly PetChronicConditionDto[];
	medicalAlerts: readonly PetMedicalAlertDto[];
}): MedicationSafetyEvaluationResult {
	if (!params.product) {
		return { clinicalAlerts: [], stockWarnings: [] };
	}

	const productText = `${params.product.productName} ${params.product.genericName ?? ""}`;
	const productTokens = tokenizeDrugText(productText);
	const clinicalAlerts: MedicationSafetyWarningItem[] = [];
	const seenKeys = new Set<string>();

	const activeAllergies = params.allergies.filter(
		(item) =>
			item.verificationStatus === "CONFIRMED" ||
			item.verificationStatus === "SUSPECTED",
	);

	for (const allergy of activeAllergies) {
		const isProductIdMatch =
			allergy.productId !== null &&
			allergy.productId === params.product.productId;
		const haystack = `${allergy.allergenName} ${allergy.relatedProductName ?? ""} ${allergy.notes ?? ""}`;
		if (!isProductIdMatch && !hasAnyTokenInText(productTokens, haystack)) {
			continue;
		}
		const key = `allergy-${allergy.allergyId}`;
		seenKeys.add(key);
		clinicalAlerts.push({
			key,
			tone: "negative",
			title: isProductIdMatch
				? `พบประวัติแพ้ตรงรหัสสินค้า: ${allergy.allergenName}`
				: `พบประวัติแพ้ยาตรงกัน: ${allergy.allergenName}`,
			detail: allergy.notes
				? `${allergy.reactionDescription} (${allergy.notes})`
				: allergy.reactionDescription,
		});
	}

	for (const alert of params.medicalAlerts) {
		if (!alert.isActive) continue;
		const haystack = `${alert.title} ${alert.description}`;
		const matchedDirect = hasAnyTokenInText(productTokens, haystack);
		if (!matchedDirect) continue;
		const key = `alert-${alert.alertId}`;
		if (seenKeys.has(key)) continue;
		seenKeys.add(key);
		clinicalAlerts.push({
			key,
			tone: "negative",
			title: `ข้อควรระวังทางการแพทย์: ${alert.title}`,
			detail: alert.description,
		});
	}

	const isNsaid = hasAnyTokenInText(
		["nsaid", "nsaids", "meloxicam"],
		productText,
	);
	const isSteroid = hasAnyTokenInText(
		["prednisolone", "corticosteroid"],
		productText,
	);
	const activeConditions = params.chronicConditions.filter(
		(item) => item.conditionStatus !== "RESOLVED",
	);

	for (const condition of activeConditions) {
		const conditionText =
			`${condition.conditionName} ${condition.managementNotes ?? ""}`.toLowerCase();
		const hasRenalRisk =
			isNsaid &&
			(conditionText.includes("ไต") ||
				conditionText.includes("renal") ||
				conditionText.includes("kidney") ||
				conditionText.includes("กระเพาะ") ||
				conditionText.includes("gastritis"));
		const hasSteroidRisk =
			isSteroid &&
			(conditionText.includes("เบาหวาน") ||
				conditionText.includes("diabetes") ||
				conditionText.includes("กระเพาะ"));

		if (!hasRenalRisk && !hasSteroidRisk) continue;
		const key = `condition-${condition.conditionId}`;
		if (seenKeys.has(key)) continue;
		seenKeys.add(key);
		clinicalAlerts.push({
			key,
			tone: "warning",
			title: `เฝ้าระวังร่วมกับโรคประจำตัว: ${condition.conditionName}`,
			detail:
				condition.managementNotes ??
				"ควรปรับขนาดยาหรือพิจารณาทางเลือกที่ปลอดภัยกว่าสำหรับโรคประจำตัวนี้",
		});
	}

	const stockWarnings: MedicationSafetyWarningItem[] = [];
	if (params.product.usableQtyOnHand <= 0) {
		stockWarnings.push({
			key: `out-of-stock-${params.product.productId}`,
			tone: "warning",
			title: "ยอดคงเหลือพร้อมจ่ายในคลังยาเป็น 0",
			detail: `ขณะนี้ไม่พบสต็อกพร้อมจ่ายของรายการนี้ สามารถบันทึกคำสั่งไว้เพื่อรอเติมสต็อกได้`,
		});
	} else if (
		params.qtyRequested !== null &&
		params.qtyRequested > params.product.usableQtyOnHand
	) {
		stockWarnings.push({
			key: `insufficient-stock-${params.product.productId}`,
			tone: "warning",
			title: "จำนวนที่ระบุมากกว่ายอดคงเหลือในคลังยา",
			detail: `ต้องการใช้ ${formatPharmacyQuantity(params.qtyRequested)} ${params.product.baseUnit} แต่คลังมีพร้อมจ่าย ${formatPharmacyQuantity(params.product.usableQtyOnHand)} ${params.product.baseUnit}`,
		});
	} else if (params.product.isLowStock) {
		stockWarnings.push({
			key: `low-stock-${params.product.productId}`,
			tone: "warning",
			title: "รายการนี้อยู่ในเกณฑ์สต็อกต่ำกว่าจุดสั่งซื้อ",
			detail: `คงเหลือพร้อมจ่ายในคลัง ${formatPharmacyQuantity(params.product.usableQtyOnHand)} ${params.product.baseUnit}`,
		});
	}

	return { clinicalAlerts, stockWarnings };
}

export interface UnifiedClinicServiceChargeRow {
	readonly charge: EncounterLinkedServiceChargeDto;
	readonly isFromVaccinationTab: boolean;
	readonly sourceBadgeLabel: string;
}

export function mergeClinicAndVaccineServiceCharges(params: {
	clinicServiceCharges: readonly EncounterLinkedServiceChargeDto[];
	vaccineServiceCharges: readonly EncounterLinkedServiceChargeDto[];
}): readonly UnifiedClinicServiceChargeRow[] {
	const clinicRows: UnifiedClinicServiceChargeRow[] =
		params.clinicServiceCharges.map((charge) => ({
			charge,
			isFromVaccinationTab: false,
			sourceBadgeLabel: "บันทึกในห้องตรวจ",
		}));

	const vaccineRows: UnifiedClinicServiceChargeRow[] =
		params.vaccineServiceCharges.map((charge) => ({
			charge,
			isFromVaccinationTab: true,
			sourceBadgeLabel: "เชื่อมจากสมุดวัคซีน",
		}));

	return [...clinicRows, ...vaccineRows].sort((left, right) =>
		right.charge.createdAt.localeCompare(left.charge.createdAt),
	);
}

export interface PrescriptionStatusBadgeMeta {
	readonly label: string;
	readonly tone: EncounterTabMedicationsBadgeTone;
}

const PRESCRIPTION_STATUS_META_MAP: Readonly<
	Record<EncounterPrescriptionStatusDto, PrescriptionStatusBadgeMeta>
> = {
	PENDING_DISPENSE: {
		label: "รอจัดจ่ายยา",
		tone: "warning",
	},
	PARTIALLY_DISPENSED: {
		label: "จ่ายยาบางส่วนแล้ว",
		tone: "info",
	},
	DISPENSED: {
		label: "จ่ายยาครบแล้ว",
		tone: "success",
	},
	CANCELLED: {
		label: "ยกเลิกใบสั่งยา",
		tone: "negative",
	},
};

export function getPrescriptionStatusMeta(
	status: EncounterPrescriptionStatusDto,
): PrescriptionStatusBadgeMeta {
	return PRESCRIPTION_STATUS_META_MAP[status];
}

const PRESCRIPTION_ITEM_STATUS_META_MAP: Readonly<
	Record<EncounterPrescriptionItemStatusDto, PrescriptionStatusBadgeMeta>
> = {
	PENDING: {
		label: "รอจัดจ่าย",
		tone: "warning",
	},
	PARTIALLY_DISPENSED: {
		label: "จ่ายบางส่วน",
		tone: "info",
	},
	DISPENSED: {
		label: "จ่ายครบแล้ว",
		tone: "success",
	},
	CANCELLED: {
		label: "ยกเลิกรายการ",
		tone: "negative",
	},
};

export function getPrescriptionItemStatusMeta(
	status: EncounterPrescriptionItemStatusDto,
): PrescriptionStatusBadgeMeta {
	return PRESCRIPTION_ITEM_STATUS_META_MAP[status];
}

const IN_CLINIC_MED_STATUS_META_MAP: Readonly<
	Record<EncounterInClinicMedicationStatusDto, PrescriptionStatusBadgeMeta>
> = {
	PENDING_PHARMACY_SYNC: {
		label: "รอผูกตัดสต็อกที่ห้องยา",
		tone: "warning",
	},
	STOCK_DEDUCTED: {
		label: "ตัดสต็อกแล้ว",
		tone: "success",
	},
	CANCELLED: {
		label: "ยกเลิกรายการ",
		tone: "negative",
	},
};

export function getInClinicMedStatusMeta(
	status: EncounterInClinicMedicationStatusDto,
): PrescriptionStatusBadgeMeta {
	return IN_CLINIC_MED_STATUS_META_MAP[status];
}

export function formatEstimatedSubtotalBaht(amount: number): string {
	return formatBahtAmount(Math.round(amount * 100) / 100);
}

export function focusFirstInvalidFormControl(): void {
	if (typeof document === "undefined") return;
	requestAnimationFrame(() => {
		const target = document.querySelector<HTMLElement>(
			'[data-invalid="true"] input:not([disabled]), [data-invalid="true"] textarea:not([disabled]), [data-invalid="true"] [role="combobox"]:not([disabled])',
		);
		if (!target) return;
		target.focus();
		target.scrollIntoView({ behavior: "smooth", block: "center" });
	});
}
