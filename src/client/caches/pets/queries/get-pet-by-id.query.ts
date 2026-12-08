import { queryOptions } from "@tanstack/react-query";
import { getPetByIdFn } from "#/server-functions/pets/get-pet-by-id.fn";
import { petsKeys } from "../keys";

export function getPetByIdQuery(petId: number) {
	return queryOptions({
		queryKey: petsKeys.detail(petId),
		queryFn: () => getPetByIdFn({ data: { petId } }),
	});
}
