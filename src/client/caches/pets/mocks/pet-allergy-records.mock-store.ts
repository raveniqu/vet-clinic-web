import { petIdParamSchema } from "#/shared/schemas/pets/pet-inputs.schema";
import type { PetAllergyRecordsResponse } from "#/shared/schemas/pets/pet-responses.schema";
import { petAllergyRecordsResponseSchema } from "#/shared/schemas/pets/pet-responses.schema";
import type { PetAllergyRecordsSeedScenario } from "./pet-allergy-records.mock-seed";
import { SEED_ALLERGY_RECORDS_SCENARIOS_BY_PET_ID } from "./pet-allergy-records.mock-seed";

const FALLBACK_ALLERGY_RECORDS_SCENARIO: PetAllergyRecordsSeedScenario =
	SEED_ALLERGY_RECORDS_SCENARIOS_BY_PET_ID[1];

export function getPetAllergyRecordsSnapshotSync(
	petId: number,
): PetAllergyRecordsResponse {
	const { petId: validatedPetId } = petIdParamSchema.parse({ petId });
	const scenario =
		SEED_ALLERGY_RECORDS_SCENARIOS_BY_PET_ID[validatedPetId] ??
		FALLBACK_ALLERGY_RECORDS_SCENARIO;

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
