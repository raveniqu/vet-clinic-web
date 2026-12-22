import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type { PetStatusDto } from "#/shared/schemas/pets/pet-enums.schema";
import { petIdParamSchema } from "#/shared/schemas/pets/pet-inputs.schema";
import type { PetAllergyRecordsResponse } from "#/shared/schemas/pets/pet-responses.schema";
import { petAllergyRecordsResponseSchema } from "#/shared/schemas/pets/pet-responses.schema";
import type { PetAllergyRecordsSeedScenario } from "./pet-allergy-records.mock-seed";
import { SEED_ALLERGY_RECORDS_SCENARIOS_BY_PET_ID } from "./pet-allergy-records.mock-seed";

function createNeutralAllergyRecordsDefault(): PetAllergyRecordsSeedScenario {
	return {
		petStatus: "ACTIVE",
		allergyAssessmentStatus: "UNASSESSED",
		conditionAssessmentStatus: "UNASSESSED",
		lastReviewedAt: null,
		lastReviewedByName: null,
		medicalAlerts: [],
		allergies: [],
		chronicConditions: [],
	};
}

const scenarioByPetId = new Map<number, PetAllergyRecordsSeedScenario>(
	Object.entries(SEED_ALLERGY_RECORDS_SCENARIOS_BY_PET_ID).map(
		([petId, scenario]) => [Number(petId), structuredClone(scenario)],
	),
);

function getOrInitializeScenario(petId: number): PetAllergyRecordsSeedScenario {
	const existing = scenarioByPetId.get(petId);
	if (existing) {
		return existing;
	}
	const neutral = createNeutralAllergyRecordsDefault();
	scenarioByPetId.set(petId, neutral);
	return neutral;
}

export function getPetAllergyRecordsSnapshotSync(
	petId: number,
): PetAllergyRecordsResponse {
	const { petId: validatedPetId } = petIdParamSchema.parse({ petId });
	const scenario = getOrInitializeScenario(validatedPetId);

	return petAllergyRecordsResponseSchema.parse({
		petId: validatedPetId,
		petStatus: scenario.petStatus,
		allergyAssessmentStatus: scenario.allergyAssessmentStatus,
		conditionAssessmentStatus: scenario.conditionAssessmentStatus,
		lastReviewedAt: scenario.lastReviewedAt,
		lastReviewedByName: scenario.lastReviewedByName,
		medicalAlerts: scenario.medicalAlerts,
		allergies: scenario.allergies,
		chronicConditions: scenario.chronicConditions,
	});
}

export async function getPetAllergyRecordsSnapshot(
	petId: number,
): Promise<PetAllergyRecordsResponse> {
	return getPetAllergyRecordsSnapshotSync(petId);
}

export function confirmSafetyAssessmentInAllergyStore(params: {
	petId: number;
	confirmNoKnownAllergies: boolean;
	confirmNoKnownConditions: boolean;
	reviewedByName: string;
}): PetAllergyRecordsResponse {
	const { petId: validatedPetId } = petIdParamSchema.parse({
		petId: params.petId,
	});
	const existing = getOrInitializeScenario(validatedPetId);

	const nextAllergyStatus =
		params.confirmNoKnownAllergies && existing.allergies.length === 0
			? "NO_KNOWN_ALLERGIES"
			: existing.allergyAssessmentStatus;
	const nextConditionStatus =
		params.confirmNoKnownConditions && existing.chronicConditions.length === 0
			? "NO_KNOWN_CONDITIONS"
			: existing.conditionAssessmentStatus;

	scenarioByPetId.set(validatedPetId, {
		...existing,
		allergyAssessmentStatus: nextAllergyStatus,
		conditionAssessmentStatus: nextConditionStatus,
		lastReviewedAt: getTodayBangkokIsoDate(),
		lastReviewedByName: params.reviewedByName,
	});

	return getPetAllergyRecordsSnapshotSync(validatedPetId);
}

export function syncPetStatusInAllergyStore(
	petId: number,
	petStatus: PetStatusDto,
): PetAllergyRecordsResponse {
	const { petId: validatedPetId } = petIdParamSchema.parse({ petId });
	const existing = getOrInitializeScenario(validatedPetId);

	scenarioByPetId.set(validatedPetId, {
		...existing,
		petStatus: petStatus === "DECEASED" ? "DECEASED" : "ACTIVE",
	});

	return getPetAllergyRecordsSnapshotSync(validatedPetId);
}
