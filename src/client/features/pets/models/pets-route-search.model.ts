import { z } from "zod";
import type { PetsSearchParams } from "#/shared/schemas/pets.schema";
import { petsSearchParamsSchema } from "#/shared/schemas/pets.schema";

export const petsRouteSearchSchema = petsSearchParamsSchema.extend({
	openAddNewForm: z.boolean().optional(),
	editPetId: z.coerce.number<number | string>().int().positive().optional(),
});

export type PetsRouteSearch = z.infer<typeof petsRouteSearchSchema>;

export function pickPetsApiSearchParams(
	routeSearch: PetsRouteSearch,
): PetsSearchParams {
	return {
		page: routeSearch.page,
		limit: routeSearch.limit,
		search: routeSearch.search,
		ownerId: routeSearch.ownerId,
		sort: routeSearch.sort,
	};
}
