import { queryOptions } from "@tanstack/react-query";
import {
	getCoreCategoriesSnapshot,
	listCoreServiceCategories,
} from "../core.mock-store";
import { coreKeys } from "../keys";

export function listServiceCategoriesQuery() {
	return queryOptions({
		queryKey: coreKeys.serviceCategories(),
		queryFn: () => listCoreServiceCategories(),
		initialData: () => getCoreCategoriesSnapshot(),
	});
}
