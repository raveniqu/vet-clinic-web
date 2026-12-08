import { queryOptions } from "@tanstack/react-query";
import { listPetWeightsFn } from "#/server-functions/pets/list-pet-weights.fn";
import { petsKeys } from "../keys";

export function getPetWeightsQuery(petId: number) {
	return queryOptions({
		queryKey: petsKeys.weights(petId),
		queryFn: () => listPetWeightsFn({ data: { petId } }),
	});
}
