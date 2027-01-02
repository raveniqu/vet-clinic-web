import { queryOptions } from "@tanstack/react-query";
import { listServiceCatalogsFn } from "#/server-functions/core/list-service-catalogs.fn";
import { coreKeys } from "../keys";

export function listServiceCatalogsQuery() {
	return queryOptions({
		queryKey: coreKeys.serviceCatalogs(),
		queryFn: () => listServiceCatalogsFn(),
	});
}
