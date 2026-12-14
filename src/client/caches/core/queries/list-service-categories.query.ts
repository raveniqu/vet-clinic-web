import { queryOptions } from "@tanstack/react-query";
import { coreKeys } from "../keys";
import {
	getCoreCategoriesSnapshot,
	listCoreServiceCategories,
} from "../mocks/core.mock-store";

export function listServiceCategoriesQuery() {
	return queryOptions({
		queryKey: coreKeys.serviceCategories(),
		queryFn: () => listCoreServiceCategories(),
		initialData: () => getCoreCategoriesSnapshot(),
	});
}
