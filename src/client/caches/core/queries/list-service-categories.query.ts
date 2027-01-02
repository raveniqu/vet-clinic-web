import { queryOptions } from "@tanstack/react-query";
import { listServiceCategoriesFn } from "#/server-functions/core/list-service-categories.fn";
import { coreKeys } from "../keys";

export function listServiceCategoriesQuery() {
	return queryOptions({
		queryKey: coreKeys.serviceCategories(),
		queryFn: () => listServiceCategoriesFn(),
	});
}
