import { queryOptions } from "@tanstack/react-query";
import { listPetBreedsFn } from "#/server-functions/pets/list-pet-breeds.fn";
import { petsKeys } from "../keys";

export function getPetBreedsQuery(speciesId: number) {
	return queryOptions({
		queryKey: petsKeys.breeds(speciesId),
		queryFn: () => listPetBreedsFn({ data: { speciesId } }),
		enabled: speciesId > 0,
		staleTime: 5 * 60_000,
	});
}
