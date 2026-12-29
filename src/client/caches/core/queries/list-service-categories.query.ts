import { queryOptions } from "@tanstack/react-query";
import { listServiceCategoriesFn } from "#/server-functions/core/list-service-categories.fn";
import type { ListServiceCategoriesQueryInput } from "#/shared/schemas/core/core-inputs.schema";
import { coreKeys } from "../keys";

export function listServiceCategoriesQuery(
	params?: ListServiceCategoriesQueryInput,
) {
	return queryOptions({
		queryKey: coreKeys.serviceCategories(params),
		queryFn: () =>
			params
				? listServiceCategoriesFn({ data: params })
				: listServiceCategoriesFn(),
	});
}
