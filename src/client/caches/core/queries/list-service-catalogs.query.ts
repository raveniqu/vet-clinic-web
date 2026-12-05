import { queryOptions } from "@tanstack/react-query";
import {
	getCoreCatalogsSnapshot,
	listCoreServiceCatalogs,
} from "../core.mock-store";
import { coreKeys } from "../keys";

export function listServiceCatalogsQuery() {
	return queryOptions({
		queryKey: coreKeys.serviceCatalogs(),
		queryFn: () => listCoreServiceCatalogs(),
		initialData: () => getCoreCatalogsSnapshot(),
	});
}
