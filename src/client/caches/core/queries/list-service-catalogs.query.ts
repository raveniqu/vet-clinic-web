import { queryOptions } from "@tanstack/react-query";
import { listServiceCatalogsFn } from "#/server-functions/core/list-service-catalogs.fn";
import type { ListServiceCatalogsQueryInput } from "#/shared/schemas/core/core-inputs.schema";
import { coreKeys } from "../keys";

export function listServiceCatalogsQuery(
	params?: ListServiceCatalogsQueryInput,
) {
	return queryOptions({
		queryKey: coreKeys.serviceCatalogs(params),
		queryFn: () =>
			params
				? listServiceCatalogsFn({ data: params })
				: listServiceCatalogsFn(),
	});
}
