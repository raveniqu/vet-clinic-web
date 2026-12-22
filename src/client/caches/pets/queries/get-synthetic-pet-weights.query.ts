import { queryOptions } from "@tanstack/react-query";
import { petsKeys } from "../keys";
import {
	getSyntheticPetWeightsSnapshot,
	getSyntheticPetWeightsSnapshotSync,
} from "../mocks/pet-weights.mock-store";

export function getSyntheticPetWeightsQuery(petId: number) {
	return queryOptions({
		queryKey: petsKeys.weights(petId),
		queryFn: () => getSyntheticPetWeightsSnapshot(petId),
		initialData: () => getSyntheticPetWeightsSnapshotSync(petId),
	});
}
