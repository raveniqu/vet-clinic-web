import { petIdParamSchema } from "#/shared/schemas/pets/pet-inputs.schema";
import type { PetVaccineBookResponse } from "#/shared/schemas/pets/pet-responses.schema";
import { petVaccineBookResponseSchema } from "#/shared/schemas/pets/pet-responses.schema";
import type { PetVaccineBookSeedScenario } from "./pet-vaccine-book.mock-seed";
import { SEED_VACCINE_BOOK_SCENARIOS_BY_PET_ID } from "./pet-vaccine-book.mock-seed";

const FALLBACK_VACCINE_BOOK_SCENARIO: PetVaccineBookSeedScenario =
	SEED_VACCINE_BOOK_SCENARIOS_BY_PET_ID[1];

export function getPetVaccineBookSnapshotSync(
	petId: number,
): PetVaccineBookResponse {
	const { petId: validatedPetId } = petIdParamSchema.parse({ petId });
	const scenario =
		SEED_VACCINE_BOOK_SCENARIOS_BY_PET_ID[validatedPetId] ??
		FALLBACK_VACCINE_BOOK_SCENARIO;

	const overduePlanCount = scenario.plans.filter(
		(plan) => plan.planStatus === "OVERDUE",
	).length;
	const duePlanCount = scenario.plans.filter(
		(plan) => plan.planStatus === "DUE",
	).length;
	const urgentPlanCount =
		scenario.petStatus === "DECEASED" ? 0 : overduePlanCount + duePlanCount;

	return petVaccineBookResponseSchema.parse({
		petId: validatedPetId,
		petStatus: scenario.petStatus,
		referenceDate: scenario.referenceDate,
		safetyAlerts: scenario.safetyAlerts,
		plans: scenario.plans,
		history: scenario.history,
		overduePlanCount,
		duePlanCount,
		urgentPlanCount,
		hasOverduePlan: scenario.petStatus !== "DECEASED" && overduePlanCount > 0,
	});
}

export async function getPetVaccineBookSnapshot(
	petId: number,
): Promise<PetVaccineBookResponse> {
	return getPetVaccineBookSnapshotSync(petId);
}
