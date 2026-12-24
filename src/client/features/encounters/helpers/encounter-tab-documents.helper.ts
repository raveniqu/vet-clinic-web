import { formatPatientSpecsSummary } from "#/client/features/encounters/helpers/encounter-detail-labels.helper";
import type { MergedEncounterDetailView } from "#/client/features/encounters/helpers/encounter-detail-merge.helper";
import type { EncounterRbacPermissions } from "#/client/features/encounters/helpers/encounter-rbac.helper";
import { DIAGNOSTIC_ABNORMAL_FLAG_META } from "#/client/features/encounters/helpers/encounter-tab-diagnostics.helper";
import { SURGERY_ANESTHESIA_TYPE_LABELS } from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import { formatEncounterClockLabel } from "#/client/features/encounters/helpers/encounter-time.helper";
import type { EncounterFollowUpsFilter } from "#/client/features/encounters/models/encounters-documents-forms.model";
import { MUCOUS_MEMBRANE_LABEL_MAP } from "#/client/features/encounters/models/encounters-forms.model";
import { ENCOUNTER_DOCUMENT_TYPE_LABEL_MAP } from "#/client/features/encounters/models/encounters-table.model";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	formatAllergyTypeLabel,
	formatConditionStatusLabel,
} from "#/client/shared/helpers/clinical-safety-display.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type {
	AppointmentFollowUpStatusDto,
	AppointmentFollowUpTypeDto,
} from "#/shared/schemas/appointments/appointment-enums.schema";
import type { RecallFollowUpItemDto } from "#/shared/schemas/appointments/appointment-responses.schema";
import type { EncounterDocumentTypeDto } from "#/shared/schemas/encounters/encounter-enums.schema";
import type {
	EncounterListItemDto,
	EncounterVitalSignItemDto,
} from "#/shared/schemas/encounters/encounter-responses.schema";
import type { PetStatusDto } from "#/shared/schemas/pets/pet-enums.schema";

export type EncounterTabDocumentsBadgeTone =
	| "success"
	| "warning"
	| "negative"
	| "info"
	| "ghost";

export const DOCUMENTS_TONE_BADGE_MAP = {
	success: SuccessBadge,
	warning: WarningBadge,
	negative: NegativeBadge,
	info: InfoBadge,
	ghost: GhostBadge,
} as const;

export const FOLLOW_UP_STATUS_META: Readonly<
	Record<
		AppointmentFollowUpStatusDto,
		{
			readonly label: string;
			readonly tone: EncounterTabDocumentsBadgeTone;
		}
	>
> = {
	PENDING: { label: "รอนัดหมาย", tone: "warning" },
	SCHEDULED: { label: "ลงนัดหมายแล้ว", tone: "info" },
	COMPLETED: { label: "ติดตามผลแล้ว", tone: "success" },
	CANCELLED: { label: "ยกเลิกแล้ว", tone: "ghost" },
};

export const FOLLOW_UP_TYPE_META: Readonly<
	Record<
		AppointmentFollowUpTypeDto,
		{
			readonly label: string;
			readonly tone: EncounterTabDocumentsBadgeTone;
		}
	>
> = {
	RECHECK: { label: "นัดตรวจซ้ำ", tone: "info" },
	SUTURE_REMOVAL: { label: "นัดตัดไหม", tone: "warning" },
	LAB_RECHECK: { label: "นัดตรวจผลซ้ำ", tone: "info" },
	VACCINE_NEXT: { label: "นัดวัคซีนเข็มถัดไป", tone: "ghost" },
	PHONE_CHECK: { label: "โทรติดตามอาการ", tone: "ghost" },
};

export interface EncounterTabDocumentsCapabilities {
	readonly isCancelled: boolean;
	readonly isClosed: boolean;
	readonly isPetDeceased: boolean;
	readonly isVetAssistantMode: boolean;
	readonly canCreateFollowUp: boolean;
	readonly canBookFollowUp: boolean;
	readonly canManageFollowUps: boolean;
	readonly canCompletePhoneFollowUps: boolean;
	readonly canIssueMedicalDocument: boolean;
	readonly canPrintMedicalDocument: boolean;
	readonly canCreateAmendment: boolean;
}

export function resolveEncounterTabDocumentsCapabilities(params: {
	readonly encounter: EncounterListItemDto;
	readonly petStatus: PetStatusDto | null;
	readonly permissions: EncounterRbacPermissions;
}): EncounterTabDocumentsCapabilities {
	const isCancelled = params.encounter.encounterStatus === "CANCELLED";
	const isClosed = params.encounter.encounterStatus === "CLOSED";
	const isPetDeceased =
		params.encounter.petStatus === "DECEASED" ||
		params.petStatus === "DECEASED";

	return {
		isCancelled,
		isClosed,
		isPetDeceased,
		isVetAssistantMode: !params.permissions.canIssueMedicalDocuments,
		canCreateFollowUp:
			params.permissions.canManageFollowUps && !isCancelled && !isPetDeceased,
		canBookFollowUp: !isCancelled && !isPetDeceased,
		canManageFollowUps: params.permissions.canManageFollowUps && !isCancelled,
		canCompletePhoneFollowUps:
			params.permissions.canCompletePhoneFollowUps && !isCancelled,
		canIssueMedicalDocument:
			params.permissions.canIssueMedicalDocuments && !isCancelled,
		canPrintMedicalDocument: params.permissions.canPrintMedicalDocuments,
		canCreateAmendment:
			params.permissions.canCreateClinicalAmendments &&
			isClosed &&
			!isCancelled,
	};
}

export function canCompleteEncounterFollowUpItem(
	item: RecallFollowUpItemDto,
	capabilities: EncounterTabDocumentsCapabilities,
): boolean {
	if (item.status !== "PENDING" && item.status !== "SCHEDULED") {
		return false;
	}
	if (capabilities.canManageFollowUps) {
		return true;
	}
	return (
		capabilities.canCompletePhoneFollowUps &&
		item.followUpType === "PHONE_CHECK"
	);
}

export function filterEncounterFollowUps(
	items: readonly RecallFollowUpItemDto[],
	filter: EncounterFollowUpsFilter,
): readonly RecallFollowUpItemDto[] {
	if (filter === "ALL") {
		return items;
	}
	return items.filter((item) => item.status === filter);
}

export function computeFollowUpDueBadgeMeta(
	recommendedDateIso: string,
	status: AppointmentFollowUpStatusDto,
	todayIso = getTodayBangkokIsoDate(),
): {
	readonly label: string;
	readonly tone: EncounterTabDocumentsBadgeTone;
} {
	const dateText = formatThaiShortDate(recommendedDateIso, recommendedDateIso);
	if (status === "COMPLETED" || status === "CANCELLED") {
		return {
			label: `กำหนดแนะนำ ${dateText}`,
			tone: "ghost",
		};
	}

	const recMs = Date.parse(`${recommendedDateIso}T00:00:00+07:00`);
	const todayMs = Date.parse(`${todayIso}T00:00:00+07:00`);
	if (Number.isNaN(recMs) || Number.isNaN(todayMs)) {
		return {
			label: `กำหนดแนะนำ ${dateText}`,
			tone: "ghost",
		};
	}

	const diffDays = Math.round((recMs - todayMs) / 86_400_000);
	if (diffDays < 0) {
		return {
			label: `${dateText} (เลยกำหนด ${Math.abs(diffDays)} วัน)`,
			tone: "negative",
		};
	}
	if (diffDays === 0) {
		return {
			label: `${dateText} (ครบกำหนดวันนี้)`,
			tone: "warning",
		};
	}
	return {
		label: `${dateText} (อีก ${diffDays} วัน)`,
		tone: "ghost",
	};
}

function formatLatestVitalsLine(
	vital: EncounterVitalSignItemDto | undefined,
	latestWeightKg: number | null,
): string | null {
	const parts: string[] = [];
	if (latestWeightKg !== null && latestWeightKg > 0) {
		parts.push(`น้ำหนัก ${latestWeightKg.toFixed(2)} กก.`);
	}
	if (vital) {
		if (vital.temperatureC !== null) {
			parts.push(`อุณหภูมิ ${vital.temperatureC.toFixed(1)} องศาเซลเซียส`);
		}
		if (vital.heartRateBpm !== null) {
			parts.push(`ชีพจร ${vital.heartRateBpm} ครั้ง/นาที`);
		}
		if (vital.respiratoryRateBpm !== null) {
			parts.push(`อัตราหายใจ ${vital.respiratoryRateBpm} ครั้ง/นาที`);
		}
		if (vital.mucousMembrane !== null) {
			parts.push(`เยื่อเมือก ${MUCOUS_MEMBRANE_LABEL_MAP[vital.mucousMembrane]}`);
		}
		if (vital.crtSeconds !== null) {
			parts.push(`เวลาคืนตัวหลอดเลือดฝอย ${vital.crtSeconds} วินาที`);
		}
		if (vital.bcsScore !== null) {
			parts.push(`คะแนนรูปร่าง ${vital.bcsScore}/9`);
		}
		if (vital.painScore !== null) {
			parts.push(`ระดับความเจ็บปวด ${vital.painScore}/10`);
		}
	}
	return parts.length > 0 ? parts.join(", ") : null;
}

function formatSafetyLines(
	merged: MergedEncounterDetailView,
): readonly string[] {
	const allergyRecords = merged.allergyRecords;
	if (!allergyRecords) return [];

	const lines: string[] = [];
	const activeAllergies = allergyRecords.allergies.filter(
		(item) =>
			item.verificationStatus === "CONFIRMED" ||
			item.verificationStatus === "SUSPECTED",
	);
	if (activeAllergies.length > 0) {
		lines.push(
			`ประวัติแพ้: ${activeAllergies
				.map(
					(a) => `${a.allergenName} (${formatAllergyTypeLabel(a.allergyType)})`,
				)
				.join(", ")}`,
		);
	}

	const activeConditions = allergyRecords.chronicConditions.filter(
		(item) => item.conditionStatus !== "RESOLVED",
	);
	if (activeConditions.length > 0) {
		lines.push(
			`โรคประจำตัว: ${activeConditions
				.map(
					(c) =>
						`${c.conditionName} (${formatConditionStatusLabel(c.conditionStatus)})`,
				)
				.join(", ")}`,
		);
	}
	return lines;
}

function resolveDefaultDocumentTitle(params: {
	readonly documentType: EncounterDocumentTypeDto;
	readonly petName: string;
	readonly referredHospitalName?: string | null;
}): string {
	const typeLabel = ENCOUNTER_DOCUMENT_TYPE_LABEL_MAP[params.documentType];
	if (
		params.documentType === "REFERRAL_LETTER" &&
		params.referredHospitalName?.trim()
	) {
		return `${typeLabel} (${params.referredHospitalName.trim()}) — ${params.petName}`;
	}
	return `${typeLabel} — ${params.petName}`;
}

export function buildMedicalDocumentDraft(params: {
	readonly merged: MergedEncounterDetailView;
	readonly documentType: EncounterDocumentTypeDto;
	readonly referredHospitalName?: string | null;
}): {
	readonly title: string;
	readonly contentSummary: string;
} {
	const { merged, documentType, referredHospitalName } = params;
	const {
		encounter,
		patientDemographics,
		weightSummary,
		vitalSigns,
		clinicalNote,
		diagnoses,
		inClinicMedications,
		prescriptions,
		diagnosticOrders,
		surgeryRecords,
		followUps,
		dischargeInstructions,
	} = merged.detail;

	const title = resolveDefaultDocumentTitle({
		documentType,
		petName: encounter.petName,
		referredHospitalName,
	});

	const specsText = formatPatientSpecsSummary({
		speciesName: encounter.speciesName,
		breedName: encounter.breedName,
		demographics: patientDemographics,
	});
	const latestVital = vitalSigns[0];
	const vitalsLine = formatLatestVitalsLine(
		latestVital,
		weightSummary.latestWeightKg,
	);
	const safetyLines = formatSafetyLines(merged);

	const diagnosesLine =
		diagnoses.length > 0
			? diagnoses
					.map((d) =>
						d.isPrimary ? `${d.diagnosisName} (วินิจฉัยหลัก)` : d.diagnosisName,
					)
					.join(", ")
			: null;

	const activeInClinicMeds = inClinicMedications.filter(
		(m) => m.syncStatus !== "CANCELLED",
	);
	const inClinicMedsLine =
		activeInClinicMeds.length > 0
			? activeInClinicMeds
					.map(
						(m) =>
							`${m.productNameSnapshot} ${m.qtyUsed} ${m.unitNameSnapshot} (ให้เมื่อ ${formatEncounterClockLabel(m.createdAt)})`,
					)
					.join("; ")
			: null;

	const activeRxLines = prescriptions
		.filter((rx) => rx.prescriptionStatus !== "CANCELLED")
		.flatMap((rx) =>
			rx.items
				.filter((item) => item.itemStatus !== "CANCELLED")
				.map(
					(item) =>
						`${item.productNameSnapshot} จำนวน ${item.orderedQty} ${item.unitNameSnapshot} · ${item.dosageInstruction}`,
				),
		);

	const reviewedOrReadyLabs = diagnosticOrders.filter(
		(order) => order.orderStatus !== "CANCELLED" && order.results.length > 0,
	);
	const labLines = reviewedOrReadyLabs.map((order) => {
		const highlights = order.results
			.slice(0, 4)
			.map(
				(r) =>
					`${r.parameterName}: ${r.resultValue}${r.unit ? ` ${r.unit}` : ""} [${DIAGNOSTIC_ABNORMAL_FLAG_META[r.abnormalFlag].label}]`,
			)
			.join(", ");
		return `${order.diagnosticName}: ${highlights}`;
	});

	const lines: string[] = [];

	if (documentType === "REFERRAL_LETTER") {
		lines.push(
			`ข้อมูลสัตว์ป่วย: ${encounter.petName} (${encounter.petCode}) · ${specsText} · เจ้าของ: ${encounter.ownerName}`,
		);
		if (referredHospitalName?.trim()) {
			lines.push(`สถานพยาบาลปลายทาง: ${referredHospitalName.trim()}`);
		}
		if (encounter.chiefComplaint?.trim()) {
			lines.push(`อาการสำคัญแรกรับ: ${encounter.chiefComplaint.trim()}`);
		}
		if (vitalsLine) {
			lines.push(`สัญญาณชีพล่าสุด: ${vitalsLine}`);
		}
		if (safetyLines.length > 0) {
			lines.push(...safetyLines);
		}
		if (diagnosesLine) {
			lines.push(`การวินิจฉัยเบื้องต้น/หลัก: ${diagnosesLine}`);
		}
		if (clinicalNote.objective?.trim() || clinicalNote.assessment?.trim()) {
			lines.push(
				`สรุปการตรวจและประเมินอาการ: ${[
					clinicalNote.objective?.trim(),
					clinicalNote.assessment?.trim(),
				]
					.filter(Boolean)
					.join(" · ")}`,
			);
		}
		if (inClinicMedsLine) {
			lines.push(`ยาและสารน้ำที่ให้แล้วในคลินิก: ${inClinicMedsLine}`);
		}
		if (labLines.length > 0) {
			lines.push(`ผลตรวจทางห้องปฏิบัติการและภาพวินิจฉัย: ${labLines.join(" | ")}`);
		}
		const activeOrLatestSurgery = surgeryRecords.find(
			(s) => s.surgeryStatus !== "CANCELLED",
		);
		if (activeOrLatestSurgery) {
			lines.push(
				`หัตถการและยาสลบ: ${activeOrLatestSurgery.procedureName} (${SURGERY_ANESTHESIA_TYPE_LABELS[activeOrLatestSurgery.anesthesiaType]})${activeOrLatestSurgery.anestheticAgentsUsed ? ` · ${activeOrLatestSurgery.anestheticAgentsUsed}` : ""}`,
			);
		}
		if (clinicalNote.plan?.trim()) {
			lines.push(`ข้อเสนอแนะและเหตุผลการส่งต่อ: ${clinicalNote.plan.trim()}`);
		}
		return {
			title,
			contentSummary: lines.join("\n"),
		};
	}

	if (documentType === "HEALTH_CERTIFICATE") {
		lines.push(
			`ขอรับรองว่า ${encounter.petName} (${encounter.petCode}) · ${specsText}${patientDemographics.microchipNumber ? ` · เลขไมโครชิป ${patientDemographics.microchipNumber}` : ""} ของ ${encounter.ownerName}`,
		);
		if (vitalsLine) {
			lines.push(`ผลการตรวจสัญญาณชีพและร่างกายทั่วไป: ${vitalsLine}`);
		}
		lines.push(
			safetyLines.length > 0
				? safetyLines.join(" · ")
				: "การคัดกรองประวัติแพ้และโรคประจำตัว: ไม่พบประวัติเสี่ยงสำคัญ",
		);
		if (diagnosesLine) {
			lines.push(`สรุปผลการตรวจสุขภาพ: ${diagnosesLine}`);
		} else if (clinicalNote.assessment?.trim()) {
			lines.push(`สรุปผลการตรวจ: ${clinicalNote.assessment.trim()}`);
		} else {
			lines.push(
				"สรุปผลการตรวจ: สัตว์มีสุขภาพร่างกายแข็งแรงทั่วไป เหมาะสมตามเกณฑ์การตรวจประจำวัน",
			);
		}
		return {
			title,
			contentSummary: lines.join("\n"),
		};
	}

	if (documentType === "VACCINATION_CERTIFICATE") {
		lines.push(
			`ใบรับรองการให้วัคซีนและการป้องกันโรคสำหรับ ${encounter.petName} (${encounter.petCode}) · ${specsText} · เจ้าของ: ${encounter.ownerName}`,
		);
		const encounterVaccineRecords = (merged.vaccineBook?.history ?? []).filter(
			(rec) =>
				rec.encounterCode === encounter.encounterNumber ||
				rec.administeredDate === encounter.startedAt.slice(0, 10),
		);
		const targetRecords =
			encounterVaccineRecords.length > 0
				? encounterVaccineRecords
				: (merged.vaccineBook?.history ?? []).slice(0, 5);
		if (targetRecords.length > 0) {
			for (const rec of targetRecords) {
				lines.push(
					`• ${rec.itemName} (${formatThaiShortDate(rec.administeredDate, rec.administeredDate)})${rec.lotNumber ? ` · เลขรุ่นผลิต ${rec.lotNumber}` : ""}${rec.manufacturer ? ` · ${rec.manufacturer}` : ""}`,
				);
			}
		} else {
			lines.push("• ได้รับการตรวจประเมินสุขภาพและบันทึกประวัติวัคซีนตามกำหนดของคลินิก");
		}
		const duePlans = (merged.vaccineBook?.plans ?? [])
			.filter(
				(plan) => plan.planStatus === "PLANNED" || plan.planStatus === "DUE",
			)
			.slice(0, 3);
		if (duePlans.length > 0) {
			lines.push(
				`กำหนดเข็มถัดไป: ${duePlans.map((p) => `${p.itemName} วันที่ ${formatThaiShortDate(p.plannedDueDate, p.plannedDueDate)}`).join(", ")}`,
			);
		}
		return {
			title,
			contentSummary: lines.join("\n"),
		};
	}

	if (documentType === "DISCHARGE_SUMMARY") {
		lines.push(
			`สรุปการรักษาสำหรับ ${encounter.petName} (${encounter.petCode}) · เจ้าของ: ${encounter.ownerName}`,
		);
		if (diagnosesLine) {
			lines.push(`ผลการวินิจฉัย: ${diagnosesLine}`);
		}
		if (activeRxLines.length > 0) {
			lines.push(`รายการยากลับบ้าน:\n• ${activeRxLines.join("\n• ")}`);
		}
		const homeCareNotes = [
			dischargeInstructions?.trim(),
			clinicalNote.plan?.trim(),
			surgeryRecords.find((s) => s.homeCareInstructions)?.homeCareInstructions,
		].filter(Boolean);
		if (homeCareNotes.length > 0) {
			lines.push(`คำแนะนำการดูแลต่อเนื่องที่บ้าน: ${homeCareNotes.join(" · ")}`);
		}
		const activeFollowUps = followUps.filter(
			(f) => f.status === "PENDING" || f.status === "SCHEDULED",
		);
		if (activeFollowUps.length > 0) {
			lines.push(
				`นัดติดตามอาการ: ${activeFollowUps
					.map(
						(f) =>
							`${FOLLOW_UP_TYPE_META[f.followUpType].label} วันที่ ${formatThaiShortDate(f.recommendedDate, f.recommendedDate)} (${f.reason})`,
					)
					.join("; ")}`,
			);
		}
		return {
			title,
			contentSummary: lines.join("\n"),
		};
	}

	lines.push(
		`รายงานประวัติการตรวจรักษาเลขที่ ${encounter.encounterNumber} · ${encounter.petName} (${encounter.petCode}) · ${specsText}`,
	);
	if (encounter.chiefComplaint?.trim()) {
		lines.push(`อาการสำคัญ: ${encounter.chiefComplaint.trim()}`);
	}
	if (vitalsLine) {
		lines.push(`สัญญาณชีพ: ${vitalsLine}`);
	}
	if (clinicalNote.subjective?.trim()) {
		lines.push(`ซักประวัติ: ${clinicalNote.subjective.trim()}`);
	}
	if (clinicalNote.objective?.trim()) {
		lines.push(`ตรวจร่างกาย: ${clinicalNote.objective.trim()}`);
	}
	if (diagnosesLine) {
		lines.push(`การวินิจฉัย: ${diagnosesLine}`);
	}
	if (inClinicMedsLine) {
		lines.push(`ยาที่ใช้ในคลินิก: ${inClinicMedsLine}`);
	}
	if (activeRxLines.length > 0) {
		lines.push(`ยากลับบ้าน: ${activeRxLines.join("; ")}`);
	}
	if (labLines.length > 0) {
		lines.push(`ผลตรวจประกอบ: ${labLines.join(" | ")}`);
	}
	if (clinicalNote.plan?.trim()) {
		lines.push(`แผนการรักษา: ${clinicalNote.plan.trim()}`);
	}
	return {
		title,
		contentSummary: lines.join("\n"),
	};
}

export function resolveEncounterMedicalDocumentTitle(
	documentType: EncounterDocumentTypeDto,
	petName: string,
	referredHospitalName?: string | null,
): string {
	return resolveDefaultDocumentTitle({
		documentType,
		petName,
		referredHospitalName,
	});
}
