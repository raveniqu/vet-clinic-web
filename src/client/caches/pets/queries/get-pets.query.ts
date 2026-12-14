import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { listPetsFn } from "#/server-functions/pets/list-pets.fn";
import type { PetsSearchParams } from "#/shared/schemas/pets/pet-inputs.schema";
import { petsKeys } from "../keys";

export function getPetsQuery(params: PetsSearchParams) {
	return queryOptions({
		queryKey: petsKeys.list(params),
		queryFn: () => listPetsFn({ data: params }),
	});
}

export function getPetsInfiniteQuery(params: Omit<PetsSearchParams, "page">) {
	return infiniteQueryOptions({
		queryKey: petsKeys.infiniteList(params),
		initialPageParam: 1,
		queryFn: ({ pageParam }) =>
			listPetsFn({
				data: {
					...params,
					page: pageParam,
				},
			}),
		getNextPageParam: (lastPage) =>
			lastPage.hasNext ? lastPage.page + 1 : undefined,
	});
}
