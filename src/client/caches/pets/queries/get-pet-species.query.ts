import { queryOptions } from "@tanstack/react-query";
import { listPetSpeciesFn } from "#/server-functions/pets/list-pet-species.fn";
import { petsKeys } from "../keys";

export function getPetSpeciesQuery() {
	return queryOptions({
		queryKey: petsKeys.species(),
		queryFn: () => listPetSpeciesFn(),
		staleTime: 5 * 60_000,
	});
}
