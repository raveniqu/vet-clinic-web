import { getNowBangkokIsoDateTime } from "#/shared/helpers/bangkok-date.helper";
import type { RecordPetWeightInput } from "#/shared/schemas/pets/pet-inputs.schema";
import {
	petIdParamSchema,
	recordPetWeightInputSchema,
} from "#/shared/schemas/pets/pet-inputs.schema";
import type {
	PetWeightItemDto,
	PetWeightListResponse,
} from "#/shared/schemas/pets/pet-responses.schema";
import { petWeightListResponseSchema } from "#/shared/schemas/pets/pet-responses.schema";
import { createInitialSyntheticPetWeightsSeed } from "./pet-weights.mock-seed";

interface SyntheticPetWeightsMockState {
	weightsByPetId: Map<number, PetWeightItemDto[]>;
	nextWeightId: number;
}

function createInitialMockState(): SyntheticPetWeightsMockState {
	const seed = createInitialSyntheticPetWeightsSeed();
	let maxWeightId = 9000;
	const weightsByPetId = new Map<number, PetWeightItemDto[]>();

	for (const [petIdStr, items] of Object.entries(seed)) {
		const cloned = items.map((item) => {
			maxWeightId = Math.max(maxWeightId, item.weightId);
			return structuredClone(item);
		});
		weightsByPetId.set(
			Number(petIdStr),
			cloned.sort(
				(a, b) => Date.parse(b.measuredAt) - Date.parse(a.measuredAt),
			),
		);
	}

	return {
		weightsByPetId,
		nextWeightId: maxWeightId + 1,
	};
}

const mockState = createInitialMockState();

function sortWeightsDescending(
	weights: readonly PetWeightItemDto[],
): PetWeightItemDto[] {
	return [...weights].sort(
		(a, b) => Date.parse(b.measuredAt) - Date.parse(a.measuredAt),
	);
}

export function getSyntheticPetWeightsSnapshotSync(
	petId: number,
): PetWeightListResponse {
	const { petId: validatedPetId } = petIdParamSchema.parse({ petId });
	const existing = mockState.weightsByPetId.get(validatedPetId) ?? [];

	return petWeightListResponseSchema.parse({
		weights: sortWeightsDescending(existing).map((item) =>
			structuredClone(item),
		),
	});
}

export async function getSyntheticPetWeightsSnapshot(
	petId: number,
): Promise<PetWeightListResponse> {
	return getSyntheticPetWeightsSnapshotSync(petId);
}

export async function recordSyntheticPetWeightInStore(
	rawInput: RecordPetWeightInput,
): Promise<PetWeightListResponse> {
	const parsed = recordPetWeightInputSchema.parse(rawInput);
	const nowIso = getNowBangkokIsoDateTime();
	const measuredAt = parsed.measuredAt ?? nowIso;

	const newRecord: PetWeightItemDto = {
		weightId: mockState.nextWeightId,
		weightKg: parsed.newWeightKg,
		measuredAt,
		createdAt: nowIso,
	};
	mockState.nextWeightId += 1;

	const existing = mockState.weightsByPetId.get(parsed.petId) ?? [];
	const updated = sortWeightsDescending([newRecord, ...existing]);
	mockState.weightsByPetId.set(parsed.petId, updated);

	return petWeightListResponseSchema.parse({
		weights: updated.map((item) => structuredClone(item)),
	});
}
