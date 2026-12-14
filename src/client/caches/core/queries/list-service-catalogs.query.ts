import { queryOptions } from "@tanstack/react-query";
import { coreKeys } from "../keys";
import {
	getCoreCatalogsSnapshot,
	listCoreServiceCatalogs,
} from "../mocks/core.mock-store";

export function listServiceCatalogsQuery() {
	return queryOptions({
		queryKey: coreKeys.serviceCatalogs(),
		queryFn: () => listCoreServiceCatalogs(),
		initialData: () => getCoreCatalogsSnapshot(),
	});
}
