import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type { PetStatusDto } from "#/shared/schemas/pets/pet-enums.schema";
import { petIdParamSchema } from "#/shared/schemas/pets/pet-inputs.schema";
import type { PetVaccineBookResponse } from "#/shared/schemas/pets/pet-responses.schema";
import { petVaccineBookResponseSchema } from "#/shared/schemas/pets/pet-responses.schema";
import type { PetVaccineBookSeedScenario } from "./pet-vaccine-book.mock-seed";
import { SEED_VACCINE_BOOK_SCENARIOS_BY_PET_ID } from "./pet-vaccine-book.mock-seed";

function createNeutralVaccineBookDefault(): PetVaccineBookSeedScenario {
	return {
		petStatus: "ACTIVE",
		referenceDate: getTodayBangkokIsoDate(),
		safetyAlerts: [],
		plans: [],
		history: [],
	};
}

const vaccineScenarioByPetId = new Map<number, PetVaccineBookSeedScenario>(
	Object.entries(SEED_VACCINE_BOOK_SCENARIOS_BY_PET_ID).map(
		([petId, scenario]) => [Number(petId), structuredClone(scenario)],
	),
);

function getOrInitializeVaccineScenario(
	petId: number,
): PetVaccineBookSeedScenario {
	const existing = vaccineScenarioByPetId.get(petId);
	if (existing) {
		return existing;
	}
	const neutral = createNeutralVaccineBookDefault();
	vaccineScenarioByPetId.set(petId, neutral);
	return neutral;
}

export function getPetVaccineBookSnapshotSync(
	petId: number,
): PetVaccineBookResponse {
	const { petId: validatedPetId } = petIdParamSchema.parse({ petId });
	const scenario = getOrInitializeVaccineScenario(validatedPetId);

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

export function syncPetStatusInVaccineStore(
	petId: number,
	petStatus: PetStatusDto,
): PetVaccineBookResponse {
	const { petId: validatedPetId } = petIdParamSchema.parse({ petId });
	const existing = getOrInitializeVaccineScenario(validatedPetId);
	const nextStatus = petStatus === "DECEASED" ? "DECEASED" : "ACTIVE";

	const nextPlans =
		nextStatus === "DECEASED"
			? existing.plans.map((plan) =>
					plan.planStatus === "PLANNED" ||
					plan.planStatus === "DUE" ||
					plan.planStatus === "OVERDUE"
						? {
								...plan,
								planStatus: "CANCELLED" as const,
								skipOrCancelReason:
									plan.skipOrCancelReason ??
									"ยกเลิกแผนอัตโนมัติเนื่องจากสัตว์เลี้ยงเสียชีวิต",
							}
						: plan,
				)
			: existing.plans;

	vaccineScenarioByPetId.set(validatedPetId, {
		...existing,
		petStatus: nextStatus,
		plans: nextPlans,
	});

	return getPetVaccineBookSnapshotSync(validatedPetId);
}
