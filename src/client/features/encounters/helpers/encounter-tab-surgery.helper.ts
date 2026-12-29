import type { EncounterRbacPermissions } from "#/client/features/encounters/helpers/encounter-rbac.helper";
import { formatBahtAmount } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import type {
	ConsentEvidenceDraft,
	SurgeryRecordsFilter,
} from "#/client/features/encounters/models/encounters-surgery-forms.model";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import type {
	ServiceCatalogItemDto,
	ServicePriceDto,
} from "#/shared/schemas/core/core-responses.schema";
import type {
	AnesthesiaMonitoringPhaseDto,
	ConsentRelationshipToPetDto,
	SurgeryAnesthesiaTypeDto,
	SurgeryProcedureCategoryDto,
	SurgeryStatusDto,
} from "#/shared/schemas/encounters/encounter-enums.schema";
import { consentSignatureMimeTypeSchema } from "#/shared/schemas/encounters/encounter-enums.schema";
import type {
	EncounterInClinicMedicationDto,
	EncounterListItemDto,
	EncounterSurgeryRecordDto,
	EncounterVitalSignItemDto,
} from "#/shared/schemas/encounters/encounter-responses.schema";
import type { CostEstimateStatusDto } from "#/shared/schemas/estimates/estimate-enums.schema";
import type { PetAllergyRecordsResponse } from "#/shared/schemas/pets/pet-responses.schema";
import type { PharmacyProductWithStockDto } from "#/shared/schemas/pharmacy/pharmacy-responses.schema";

export type EncounterTabSurgeryBadgeTone =
	| "success"
	| "warning"
	| "negative"
	| "info"
	| "ghost";

export const SURGERY_TONE_BADGE_MAP = {
	success: SuccessBadge,
	warning: WarningBadge,
	negative: NegativeBadge,
	info: InfoBadge,
	ghost: GhostBadge,
} as const;

export interface SurgeryStatusMeta {
	readonly label: string;
	readonly tone: EncounterTabSurgeryBadgeTone;
}

export const COST_ESTIMATE_STATUS_META: Readonly<
	Record<CostEstimateStatusDto, SurgeryStatusMeta>
> = {
	DRAFT: { label: "ฉบับร่าง", tone: "ghost" },
	PRESENTED: { label: "เสนอเจ้าของพิจารณา", tone: "info" },
	ACCEPTED: { label: "เจ้าของตกลงรับการรักษา", tone: "success" },
	DECLINED: { label: "เจ้าของปฏิเสธ", tone: "negative" },
	EXPIRED: { label: "หมดอายุแล้ว", tone: "ghost" },
};

export const SURGERY_PROCEDURE_CATEGORY_LABELS: Readonly<
	Record<SurgeryProcedureCategoryDto, string>
> = {
	SURGERY: "ผ่าตัดศัลยกรรม",
	DENTAL: "หัตถการทันตกรรม",
	MINOR_PROCEDURE: "หัตถการขนาดเล็ก",
};

export const SURGERY_ANESTHESIA_TYPE_LABELS: Readonly<
	Record<SurgeryAnesthesiaTypeDto, string>
> = {
	GENERAL: "วางยาสลบทั่วไป",
	LOCAL: "ฉีดยาชาเฉพาะที่",
	SEDATION: "ให้ยาซึม",
	NONE: "ไม่ใช้วิธีระงับความรู้สึก",
};

export const SURGERY_STATUS_META: Readonly<
	Record<SurgeryStatusDto, SurgeryStatusMeta>
> = {
	IN_PROGRESS: { label: "กำลังผ่าตัดหรือทำหัตถการ", tone: "info" },
	IN_RECOVERY: { label: "กำลังพักฟื้นและเฝ้าดูอาการ", tone: "warning" },
	DISCHARGED_HOME: { label: "จำหน่ายกลับบ้านเรียบร้อย", tone: "success" },
	REFERRED: { label: "ส่งต่อโรงพยาบาลสัตว์", tone: "negative" },
	CANCELLED: { label: "ยกเลิกการผ่าตัด", tone: "ghost" },
};

export const ANESTHESIA_PHASE_META: Readonly<
	Record<AnesthesiaMonitoringPhaseDto, SurgeryStatusMeta>
> = {
	PRE_OP: { label: "ก่อนผ่าตัด", tone: "info" },
	INTRA_OP: { label: "ระหว่างผ่าตัด", tone: "warning" },
	RECOVERY: { label: "พักฟื้นหลังผ่าตัด", tone: "success" },
};

export const CONSENT_RELATIONSHIP_LABELS: Readonly<
	Record<ConsentRelationshipToPetDto, string>
> = {
	OWNER: "เจ้าของสัตว์เลี้ยง",
	AUTHORIZED_PROXY: "ผู้ได้รับมอบหมายจากเจ้าของ",
};

export const SURGERY_FILTER_LABELS: Readonly<
	Record<SurgeryRecordsFilter, string>
> = {
	ALL: "ทั้งหมด",
	ACTIVE: "กำลังทำ/พักฟื้น",
	COMPLETED: "เสร็จสิ้น/ส่งต่อ",
	CANCELLED: "ยกเลิกแล้ว",
};

export interface EncounterTabSurgeryCapabilities {
	readonly isPetDeceased: boolean;
	readonly isClosed: boolean;
	readonly isCancelled: boolean;
	readonly isStandardWriteLocked: boolean;
	readonly canCreateOrPresentEstimate: boolean;
	readonly canDecideEstimateOutcome: boolean;
	readonly canManageConsents: boolean;
	readonly canAttachConsentEvidence: boolean;
	readonly canManageSurgeryRecords: boolean;
	readonly canRecordAnesthesiaMonitoring: boolean;
	readonly canDeleteAnesthesiaMonitoring: boolean;
}

export function resolveEncounterTabSurgeryCapabilities(params: {
	readonly encounter: EncounterListItemDto;
	readonly petStatus?: string | null;
	readonly permissions: EncounterRbacPermissions;
}): EncounterTabSurgeryCapabilities {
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
		canCreateOrPresentEstimate:
			!isStandardWriteLocked && params.permissions.canManageEstimates,
		canDecideEstimateOutcome:
			!isStandardWriteLocked && params.permissions.canDecideEstimateOutcome,
		canManageConsents:
			!isStandardWriteLocked && params.permissions.canManageTreatmentConsents,
		canAttachConsentEvidence:
			!isStandardWriteLocked && params.permissions.canAttachConsentEvidence,
		canManageSurgeryRecords:
			!isStandardWriteLocked && params.permissions.canManageSurgeryRecords,
		canRecordAnesthesiaMonitoring:
			!isStandardWriteLocked &&
			params.permissions.canRecordAnesthesiaMonitoring,
		canDeleteAnesthesiaMonitoring:
			!isStandardWriteLocked &&
			params.permissions.canDeleteAnesthesiaMonitoring,
	};
}

export interface SurgeryConsentGateEvaluation {
	readonly requiresConsent: boolean;
	readonly reasonLabel: string;
}

export function evaluateSurgeryConsentGate(params: {
	readonly encounter: EncounterListItemDto;
	readonly allergyRecords: PetAllergyRecordsResponse | null;
	readonly procedureCategory: SurgeryProcedureCategoryDto;
	readonly anesthesiaType: SurgeryAnesthesiaTypeDto;
}): SurgeryConsentGateEvaluation {
	if (params.encounter.isEmergency) {
		return {
			requiresConsent: false,
			reasonLabel: "เคสฉุกเฉินได้รับการยกเว้นชั่วคราวตามนโยบายช่วยชีวิตเร่งด่วน",
		};
	}

	const hasAllergyRisk =
		params.encounter.allergyAssessmentStatus === "HAS_ALLERGIES" ||
		Boolean(
			params.allergyRecords?.allergies.some(
				(item) =>
					item.verificationStatus === "CONFIRMED" ||
					item.verificationStatus === "SUSPECTED",
			),
		);
	const hasConditionRisk =
		params.encounter.conditionAssessmentStatus === "HAS_CONDITIONS" ||
		Boolean(
			params.allergyRecords?.chronicConditions.some(
				(item) => item.conditionStatus !== "RESOLVED",
			),
		);
	const hasCriticalAlert = Boolean(
		params.allergyRecords?.medicalAlerts.some(
			(item) =>
				item.isActive &&
				(item.severity === "CRITICAL" ||
					item.severity === "HIGH" ||
					item.category === "ANESTHESIA_RISK" ||
					item.category === "HIGH_RISK_PATIENT"),
		),
	);

	if (params.procedureCategory === "SURGERY") {
		return {
			requiresConsent: true,
			reasonLabel: "หมวดผ่าตัดศัลยกรรมต้องมีใบยินยอมที่เจ้าของลงนามยินยอมก่อนเสมอ",
		};
	}
	if (params.procedureCategory === "DENTAL") {
		return {
			requiresConsent: true,
			reasonLabel: "หัตถการทันตกรรมต้องมีใบยินยอมที่เจ้าของลงนามยินยอมก่อนเสมอ",
		};
	}
	if (
		params.anesthesiaType === "GENERAL" ||
		params.anesthesiaType === "SEDATION"
	) {
		return {
			requiresConsent: true,
			reasonLabel:
				"การวางยาสลบทั่วไปหรือให้ยาซึมต้องมีใบยินยอมที่เจ้าของลงนามยินยอมก่อนเสมอ",
		};
	}
	if (hasAllergyRisk || hasConditionRisk || hasCriticalAlert) {
		return {
			requiresConsent: true,
			reasonLabel:
				"สัตว์เลี้ยงมีประวัติแพ้ยา โรคประจำตัว หรือคำเตือนความเสี่ยง ต้องมีใบยินยอมลงนามก่อนทำหัตถการ",
		};
	}

	return {
		requiresConsent: false,
		reasonLabel:
			"หัตถการขนาดเล็กที่ไม่ใช้ยาสลบทั่วไปสามารถเริ่มได้ทันที (แนะนำให้ผูกใบยินยอมหากมี)",
	};
}

export function isSpayOrNeuterProcedure(params: {
	readonly serviceName?: string | null;
	readonly procedureName?: string | null;
	readonly chiefComplaint?: string | null;
}): boolean {
	const haystack = [
		params.serviceName ?? "",
		params.procedureName ?? "",
		params.chiefComplaint ?? "",
	]
		.join(" ")
		.toLowerCase();

	return (
		haystack.includes("ทำหมัน") ||
		haystack.includes("ovariohysterectomy") ||
		haystack.includes("castration") ||
		haystack.includes("orchiectomy") ||
		haystack.includes("spay") ||
		haystack.includes("neuter")
	);
}

export interface SurgeryServiceOption {
	readonly serviceCatalogId: number;
	readonly serviceName: string;
	readonly categoryCode: string;
	readonly defaultProcedureCategory: SurgeryProcedureCategoryDto;
	readonly unitPrice: number;
}

const SURGERY_PREFERRED_CATEGORIES = new Set([
	"SURGERY",
	"DENTAL",
	"WOUND_CARE",
	"MEDICAL_TREATMENT",
	"OTHER_SERVICES",
]);

const SURGERY_CATEGORY_SORT_ORDER: Readonly<Record<string, number>> = {
	SURGERY: 0,
	DENTAL: 1,
	WOUND_CARE: 2,
	MEDICAL_TREATMENT: 3,
	OTHER_SERVICES: 4,
};

export function buildSurgeryServiceOptions(params: {
	readonly catalogs: readonly ServiceCatalogItemDto[];
	readonly prices: readonly ServicePriceDto[];
}): readonly SurgeryServiceOption[] {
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
				SURGERY_PREFERRED_CATEGORIES.has(item.categoryCode),
		)
		.sort((a, b) => {
			const catOrderDiff =
				(SURGERY_CATEGORY_SORT_ORDER[a.categoryCode] ?? 99) -
				(SURGERY_CATEGORY_SORT_ORDER[b.categoryCode] ?? 99);
			if (catOrderDiff !== 0) return catOrderDiff;
			return a.serviceCatalogId - b.serviceCatalogId;
		})
		.map((item) => ({
			serviceCatalogId: item.serviceCatalogId,
			serviceName: item.serviceName,
			categoryCode: item.categoryCode,
			defaultProcedureCategory:
				item.categoryCode === "DENTAL"
					? "DENTAL"
					: item.categoryCode === "SURGERY"
						? "SURGERY"
						: "MINOR_PROCEDURE",
			unitPrice: activePriceByCatalogId.get(item.serviceCatalogId) ?? 0,
		}));
}

export interface EstimatePickableItemOption {
	readonly key: string;
	readonly itemSourceType: "SERVICE" | "PRODUCT";
	readonly serviceCatalogId: number | null;
	readonly productId: number | null;
	readonly label: string;
	readonly groupLabel: string;
	readonly defaultUnitPrice: number;
}

export function buildEstimatePickableItemOptions(params: {
	readonly catalogs: readonly ServiceCatalogItemDto[];
	readonly prices: readonly ServicePriceDto[];
	readonly products: readonly PharmacyProductWithStockDto[];
}): readonly EstimatePickableItemOption[] {
	const activePriceByCatalogId = new Map<number, number>();
	for (const price of params.prices) {
		if (price.status === "ACTIVE") {
			activePriceByCatalogId.set(price.serviceCatalogId, price.unitPrice);
		}
	}

	const serviceOptions: EstimatePickableItemOption[] = params.catalogs
		.filter((item) => item.status === "ACTIVE")
		.sort((a, b) => a.serviceCatalogId - b.serviceCatalogId)
		.map((item) => ({
			key: `SERVICE-${item.serviceCatalogId}`,
			itemSourceType: "SERVICE" as const,
			serviceCatalogId: item.serviceCatalogId,
			productId: null,
			label: item.serviceName,
			groupLabel:
				item.categoryCode === "SURGERY"
					? "บริการผ่าตัด"
					: item.categoryCode === "DENTAL"
						? "บริการทันตกรรม"
						: "ค่าบริการและตรวจคลินิก",
			defaultUnitPrice: activePriceByCatalogId.get(item.serviceCatalogId) ?? 0,
		}));

	const productOptions: EstimatePickableItemOption[] = params.products
		.filter(
			(item) =>
				item.status === "ACTIVE" &&
				(item.productCategory === "MEDICATION" ||
					item.productCategory === "MEDICAL_SUPPLY"),
		)
		.map((item) => ({
			key: `PRODUCT-${item.productId}`,
			itemSourceType: "PRODUCT" as const,
			serviceCatalogId: null,
			productId: item.productId,
			label: `${item.productName} (${item.baseUnit})`,
			groupLabel: "ค่ายาและเวชภัณฑ์ประกอบการรักษา",
			defaultUnitPrice: item.sellingPrice,
		}));

	return [...serviceOptions, ...productOptions];
}

export function formatSurgeryPriceLabel(amount: number): string {
	return `${formatBahtAmount(amount)} บาท`;
}

export function formatSurgeryPriceRangeLabel(
	minAmount: number,
	maxAmount: number,
): string {
	if (Math.abs(maxAmount - minAmount) < 0.01) {
		return `${formatBahtAmount(minAmount)} บาท`;
	}
	return `${formatBahtAmount(minAmount)} – ${formatBahtAmount(maxAmount)} บาท`;
}

export function filterSurgeryRecords(
	records: readonly EncounterSurgeryRecordDto[],
	filter: SurgeryRecordsFilter,
): readonly EncounterSurgeryRecordDto[] {
	if (filter === "ALL") return records;
	if (filter === "ACTIVE") {
		return records.filter(
			(item) =>
				item.surgeryStatus === "IN_PROGRESS" ||
				item.surgeryStatus === "IN_RECOVERY",
		);
	}
	if (filter === "COMPLETED") {
		return records.filter(
			(item) =>
				item.surgeryStatus === "DISCHARGED_HOME" ||
				item.surgeryStatus === "REFERRED",
		);
	}
	return records.filter((item) => item.surgeryStatus === "CANCELLED");
}

export function buildReferralSummaryPrefill(params: {
	readonly encounter: EncounterListItemDto;
	readonly surgeryRecord: EncounterSurgeryRecordDto;
	readonly latestVitalSign: EncounterVitalSignItemDto | null;
	readonly inClinicMedications: readonly EncounterInClinicMedicationDto[];
}): string {
	const latestLog = params.surgeryRecord.monitoringLogs[0] ?? null;
	const lines: string[] = [
		`ข้อมูลผู้ป่วย: ${params.encounter.petName} (${params.encounter.speciesName} · ${params.encounter.breedName})`,
		`หัตถการที่ดำเนินการ: ${params.surgeryRecord.procedureName} (${params.surgeryRecord.surgeryNumber})`,
		`รูปแบบระงับความรู้สึก: ${SURGERY_ANESTHESIA_TYPE_LABELS[params.surgeryRecord.anesthesiaType]}`,
	];

	if (params.surgeryRecord.anestheticAgentsUsed) {
		lines.push(`ยาสลบและยาที่ใช้: ${params.surgeryRecord.anestheticAgentsUsed}`);
	}
	if (params.surgeryRecord.operativeFindings) {
		lines.push(
			`สิ่งที่ตรวจพบระหว่างผ่าตัด: ${params.surgeryRecord.operativeFindings}`,
		);
	}
	if (params.surgeryRecord.complications) {
		lines.push(`ภาวะแทรกซ้อนที่พบ: ${params.surgeryRecord.complications}`);
	}
	if (latestLog) {
		const metrics = [
			latestLog.heartRateBpm !== null
				? `ชีพจร ${latestLog.heartRateBpm} ครั้ง/นาที`
				: null,
			latestLog.respiratoryRateBpm !== null
				? `อัตราหายใจ ${latestLog.respiratoryRateBpm} ครั้ง/นาที`
				: null,
			latestLog.spo2Percent !== null
				? `ออกซิเจน ${latestLog.spo2Percent}%`
				: null,
			latestLog.temperatureC !== null
				? `อุณหภูมิ ${latestLog.temperatureC}°C`
				: null,
		].filter(Boolean);
		if (metrics.length > 0) {
			lines.push(
				`ค่าเฝ้าระวังยาสลบล่าสุด (${ANESTHESIA_PHASE_META[latestLog.phase].label}): ${metrics.join(", ")}`,
			);
		}
	}

	const activeMeds = params.inClinicMedications.filter(
		(item) => item.syncStatus !== "CANCELLED",
	);
	if (activeMeds.length > 0) {
		lines.push(
			`ยาและสารน้ำที่ให้แล้วในคลินิก: ${activeMeds
				.map(
					(m) => `${m.productNameSnapshot} ${m.qtyUsed} ${m.unitNameSnapshot}`,
				)
				.join(", ")}`,
		);
	}

	if (params.latestVitalSign) {
		const vitalParts = [
			params.latestVitalSign.temperatureC !== null
				? `อุณหภูมิ ${params.latestVitalSign.temperatureC}°C`
				: null,
			params.latestVitalSign.heartRateBpm !== null
				? `ชีพจร ${params.latestVitalSign.heartRateBpm} ครั้ง/นาที`
				: null,
			params.latestVitalSign.respiratoryRateBpm !== null
				? `หายใจ ${params.latestVitalSign.respiratoryRateBpm} ครั้ง/นาที`
				: null,
		].filter(Boolean);
		if (vitalParts.length > 0) {
			lines.push(`สัญญาณชีพในห้องตรวจล่าสุด: ${vitalParts.join(", ")}`);
		}
	}

	return lines.join("\n");
}

const CONSENT_EVIDENCE_MAX_BYTES = 5 * 1024 * 1024;

export async function readConsentEvidenceFile(
	file: File,
): Promise<ConsentEvidenceDraft> {
	const mimeParse = consentSignatureMimeTypeSchema.safeParse(file.type);
	if (!mimeParse.success) {
		throw new Error("รองรับเฉพาะไฟล์หลักฐานประเภท เอกสาร PDF, JPEG หรือ PNG เท่านั้น");
	}
	if (file.size <= 0 || file.size > CONSENT_EVIDENCE_MAX_BYTES) {
		throw new Error("ขนาดไฟล์หลักฐานต้องไม่เกิน 5 เมกะไบต์");
	}

	const dataUrl = await new Promise<string>((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => {
			if (typeof reader.result === "string") {
				resolve(reader.result);
				return;
			}
			reject(new Error("ไม่สามารถอ่านไฟล์หลักฐานที่เลือกได้"));
		};
		reader.onerror = () => {
			reject(new Error("เกิดข้อผิดพลาดระหว่างอ่านไฟล์หลักฐาน"));
		};
		reader.readAsDataURL(file);
	});

	return {
		fileName: file.name,
		mimeType: mimeParse.data,
		fileUrl: dataUrl,
	};
}
