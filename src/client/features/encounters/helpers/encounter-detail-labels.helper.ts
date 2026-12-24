import {
	formatPetAge,
	formatPhoneNumber,
} from "#/client/shared/helpers/formatters";
import {
	formatPetSexLabel,
	formatPetStatusShortLabel,
	formatReproductiveStatusLabel,
	formatTemperamentGuidance,
	getPetStatusQueueMeta,
	getPetTemperamentMeta,
} from "#/client/shared/helpers/pet-display.helper";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type {
	EncounterDetailTabDto,
	EncounterDiagnosisTypeDto,
	EncounterMucousMembraneDto,
	EncounterStatusDto,
	EncounterTypeDto,
} from "#/shared/schemas/encounters/encounter-enums.schema";
import type { EncounterTransitionTargetStatusDto } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type {
	PetAllergyAssessmentStatusDto,
	PetConditionAssessmentStatusDto,
} from "#/shared/schemas/pets/pet-enums.schema";
import type { PetDemographicsDto } from "#/shared/schemas/pets/pet-responses.schema";
import {
	ENCOUNTER_DIAGNOSIS_TYPE_META_MAP,
	MUCOUS_MEMBRANE_LABEL_MAP,
} from "../models/encounters-forms.model";
import {
	ENCOUNTER_STATUS_META_MAP,
	ENCOUNTER_TYPE_LABEL_MAP,
} from "../models/encounters-table.model";
import {
	formatEncounterElapsedLabel,
	formatEncounterStartedLabel,
} from "./encounter-time.helper";

export interface EncounterTabDefinition {
	readonly id: EncounterDetailTabDto;
	readonly label: string;
	readonly shortLabel: string;
}

export const ENCOUNTER_DETAIL_TAB_DEFINITIONS: readonly EncounterTabDefinition[] =
	[
		{
			id: "clinical",
			label: "ตรวจรักษาและวินิจฉัย",
			shortLabel: "ตรวจรักษา",
		},
		{
			id: "safety-vaccines",
			label: "ความปลอดภัย & วัคซีน",
			shortLabel: "ปลอดภัย & วัคซีน",
		},
		{
			id: "medications",
			label: "ยา & เวชภัณฑ์",
			shortLabel: "ยา",
		},
		{
			id: "diagnostics",
			label: "แล็บ & ภาพวินิจฉัย",
			shortLabel: "แล็บ & ภาพ",
		},
		{
			id: "surgery",
			label: "ผ่าตัดและใบยินยอม",
			shortLabel: "ผ่าตัด",
		},
		{
			id: "documents-amendments",
			label: "ติดตามผล เอกสาร และแก้ไข",
			shortLabel: "ติดตามผลและเอกสาร",
		},
	];

export interface EncounterPrimaryCtaMeta {
	readonly kind: "close" | "transition" | "pos";
	readonly label: string;
	readonly targetStatus?: EncounterTransitionTargetStatusDto;
}

export function getEncounterPrimaryCtaMeta(
	status: EncounterStatusDto,
): EncounterPrimaryCtaMeta | null {
	switch (status) {
		case "IN_PROGRESS":
			return {
				kind: "close",
				label: "ลงนามปิดเคส",
			};
		case "WAITING_RESULTS":
			return {
				kind: "transition",
				label: "กลับมาตรวจต่อ",
				targetStatus: "IN_PROGRESS",
			};
		case "READY_FOR_DISCHARGE":
			return {
				kind: "close",
				label: "ลงนามปิดเคส",
			};
		case "CLOSED":
			return {
				kind: "pos",
				label: "ไปหน้าคิดเงิน",
			};
		case "CANCELLED":
			return null;
	}
}

export function getEncounterStatusBadgeMeta(status: EncounterStatusDto) {
	return ENCOUNTER_STATUS_META_MAP[status];
}

export function formatEncounterTypeDisplayLabel(
	encounterType: EncounterTypeDto,
): string {
	return ENCOUNTER_TYPE_LABEL_MAP[encounterType];
}

export function formatPatientSpecsSummary(params: {
	speciesName: string;
	breedName: string;
	demographics: PetDemographicsDto;
}): string {
	const ageText = params.demographics.dateOfBirth
		? formatPetAge(
				params.demographics.dateOfBirth,
				params.demographics.birthDateIsEstimated,
				params.demographics.ageLabel,
			)
		: params.demographics.ageLabel;

	const parts = [
		params.speciesName,
		params.breedName,
		`เพศ${formatPetSexLabel(params.demographics.sex)}`,
		formatReproductiveStatusLabel(params.demographics.reproductiveStatus),
		ageText,
	].filter((part) => part.trim().length > 0 && part !== "ไม่ระบุ");

	return parts.join(" · ");
}

export function formatWeightKgValue(weightKg: number | null): string {
	if (weightKg === null || weightKg <= 0) {
		return "ยังไม่ชั่งน้ำหนัก";
	}
	return `${weightKg.toFixed(2)} กก.`;
}

export function formatWeightDeltaLabel(deltaKg: number | null): {
	readonly text: string;
	readonly tone: "info" | "warning" | "ghost";
} | null {
	if (deltaKg === null) {
		return null;
	}
	if (Math.abs(deltaKg) < 0.01) {
		return {
			text: "คงที่",
			tone: "ghost",
		};
	}
	const sign = deltaKg > 0 ? "+" : "";
	return {
		text: `${sign}${deltaKg.toFixed(2)} กก.`,
		tone: deltaKg < 0 ? "warning" : "info",
	};
}

export function formatSafetyUnassessedReason(params: {
	allergyStatus: PetAllergyAssessmentStatusDto;
	conditionStatus: PetConditionAssessmentStatusDto;
}): string | null {
	const missingAllergy = params.allergyStatus === "UNASSESSED";
	const missingCondition = params.conditionStatus === "UNASSESSED";
	if (!missingAllergy && !missingCondition) return null;
	if (missingAllergy && missingCondition) {
		return "ยังไม่ประเมินประวัติแพ้ยาและโรคประจำตัว";
	}
	return missingAllergy
		? "ยังไม่ประเมินประวัติแพ้ยา/อาหาร"
		: "ยังไม่ประเมินประวัติโรคประจำตัว";
}

export function formatMucousMembraneLabel(
	value: EncounterMucousMembraneDto | null,
): string | null {
	if (!value) return null;
	return MUCOUS_MEMBRANE_LABEL_MAP[value];
}

export function getDiagnosisTypeBadgeMeta(
	diagnosisType: EncounterDiagnosisTypeDto,
) {
	return ENCOUNTER_DIAGNOSIS_TYPE_META_MAP[diagnosisType];
}

export function getBangkokIsoDateFromDateTime(
	isoDateTime: string | null | undefined,
): string | null {
	if (!isoDateTime) return null;
	const ms = Date.parse(isoDateTime);
	if (Number.isNaN(ms)) return null;
	return getTodayBangkokIsoDate(new Date(ms));
}

export {
	formatEncounterElapsedLabel,
	formatEncounterStartedLabel,
	formatPetStatusShortLabel,
	formatPhoneNumber,
	formatTemperamentGuidance,
	getPetStatusQueueMeta,
	getPetTemperamentMeta,
};
