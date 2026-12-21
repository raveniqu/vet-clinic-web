import type { ColumnVisibilityState } from "@tanstack/react-table";
import type { TableColumnDefinition } from "#/client/shared/hooks/use-persisted-columns";
import type {
	EncounterDocumentTypeDto,
	EncounterStatusDto,
	EncounterTypeDto,
} from "#/shared/schemas/encounters/encounter-enums.schema";
import type {
	PetAllergyAssessmentStatusDto,
	PetConditionAssessmentStatusDto,
} from "#/shared/schemas/pets/pet-enums.schema";

export const ENCOUNTERS_COLUMN_VISIBILITY_STORAGE_KEY =
	"vet-clinic:encounters:column-visibility:v1";

export type EncounterColumnKey =
	| "encounter"
	| "petOwner"
	| "encounterType"
	| "veterinarian"
	| "status"
	| "timing"
	| "chiefComplaint"
	| "safetyAssessment"
	| "closedAt";

export const DEFAULT_VISIBLE_ENCOUNTER_COLUMNS: readonly EncounterColumnKey[] =
	[
		"encounter",
		"petOwner",
		"encounterType",
		"veterinarian",
		"status",
		"timing",
	];

export const LOCKED_ENCOUNTER_COLUMNS: ReadonlySet<EncounterColumnKey> =
	new Set(["encounter"]);

export const ENCOUNTER_COLUMN_OPTIONS: readonly TableColumnDefinition<EncounterColumnKey>[] =
	[
		{
			key: "encounter",
			label: "เลขเคส & คิว/ฉุกเฉิน",
			locked: true,
			defaultVisible: true,
		},
		{
			key: "petOwner",
			label: "สัตว์เลี้ยง & เจ้าของ",
			defaultVisible: true,
		},
		{
			key: "encounterType",
			label: "ประเภทเคส",
			defaultVisible: true,
		},
		{
			key: "veterinarian",
			label: "สัตวแพทย์",
			defaultVisible: true,
		},
		{
			key: "status",
			label: "สถานะเคส",
			defaultVisible: true,
		},
		{
			key: "timing",
			label: "เวลา",
			defaultVisible: true,
		},
		{
			key: "chiefComplaint",
			label: "อาการสำคัญ (CC)",
			defaultVisible: false,
		},
		{
			key: "safetyAssessment",
			label: "ประเมินความปลอดภัย",
			defaultVisible: false,
		},
		{
			key: "closedAt",
			label: "เวลาปิดเคส",
			defaultVisible: false,
		},
	];

export function getEncounterColumnVisibilityState(
	visibleColumns: readonly EncounterColumnKey[],
): ColumnVisibilityState {
	const visibleSet = new Set<EncounterColumnKey>(visibleColumns);
	const visibility: ColumnVisibilityState = {};
	for (const option of ENCOUNTER_COLUMN_OPTIONS) {
		visibility[option.key] = option.locked ? true : visibleSet.has(option.key);
	}
	return visibility;
}

export const ENCOUNTER_TYPE_ORDER: readonly EncounterTypeDto[] = [
	"GENERAL_CONSULTATION",
	"HEALTH_CHECK",
	"VACCINATION",
	"FOLLOW_UP",
	"EMERGENCY",
	"PRE_SURGERY_EVAL",
	"SURGERY_PROCEDURE",
	"DENTAL",
	"OTHER",
];

export const ENCOUNTER_TYPE_LABEL_MAP: Record<EncounterTypeDto, string> = {
	GENERAL_CONSULTATION: "ตรวจรักษาทั่วไป",
	HEALTH_CHECK: "ตรวจสุขภาพ",
	VACCINATION: "ฉีดวัคซีนและป้องกันโรค",
	FOLLOW_UP: "ตรวจติดตามอาการ",
	EMERGENCY: "เคสฉุกเฉิน",
	PRE_SURGERY_EVAL: "ประเมินก่อนผ่าตัด",
	SURGERY_PROCEDURE: "ผ่าตัดและทำหัตถการ",
	DENTAL: "ทันตกรรม",
	OTHER: "บริการคลินิกอื่น ๆ",
};

export const ENCOUNTER_STATUS_ORDER: readonly EncounterStatusDto[] = [
	"IN_PROGRESS",
	"WAITING_RESULTS",
	"READY_FOR_DISCHARGE",
	"CLOSED",
	"CANCELLED",
];

export type EncounterStatusBadgeTone =
	| "info"
	| "warning"
	| "success"
	| "negative";

export const ENCOUNTER_STATUS_META_MAP: Record<
	EncounterStatusDto,
	{
		readonly label: string;
		readonly badgeTone: EncounterStatusBadgeTone;
	}
> = {
	IN_PROGRESS: {
		label: "กำลังตรวจรักษา",
		badgeTone: "info",
	},
	WAITING_RESULTS: {
		label: "รอผลตรวจ",
		badgeTone: "warning",
	},
	READY_FOR_DISCHARGE: {
		label: "พร้อมกลับบ้าน",
		badgeTone: "warning",
	},
	CLOSED: {
		label: "ปิดเคสแล้ว",
		badgeTone: "success",
	},
	CANCELLED: {
		label: "ยกเลิกเคส",
		badgeTone: "negative",
	},
};

export const ENCOUNTER_DOCUMENT_TYPE_LABEL_MAP: Record<
	EncounterDocumentTypeDto,
	string
> = {
	HEALTH_CERTIFICATE: "ใบรับรองสุขภาพ",
	VACCINATION_CERTIFICATE: "ใบรับรองการฉีดวัคซีน",
	REFERRAL_LETTER: "ใบส่งตัวรักษาต่อ",
	DISCHARGE_SUMMARY: "สรุปการรักษาและคำแนะนำกลับบ้าน",
	MEDICAL_REPORT: "รายงานประวัติการรักษา",
};

export function formatSafetyAssessmentSummary(params: {
	allergyStatus: PetAllergyAssessmentStatusDto;
	conditionStatus: PetConditionAssessmentStatusDto;
}): {
	readonly label: string;
	readonly tone: "success" | "warning" | "negative" | "ghost";
} {
	if (
		params.allergyStatus === "HAS_ALLERGIES" ||
		params.conditionStatus === "HAS_CONDITIONS"
	) {
		return {
			label: "มีประวัติเสี่ยง",
			tone: "negative",
		};
	}
	if (
		params.allergyStatus === "UNASSESSED" ||
		params.conditionStatus === "UNASSESSED"
	) {
		return {
			label: "ยังไม่ประเมินครบ",
			tone: "warning",
		};
	}
	return {
		label: "ประเมินแล้ว · ปกติ",
		tone: "success",
	};
}
