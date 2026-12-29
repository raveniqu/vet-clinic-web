import { queryOptions } from "@tanstack/react-query";
import { listServicePricesFn } from "#/server-functions/core/list-service-prices.fn";
import type { ListServicePricesQueryInput } from "#/shared/schemas/core/core-inputs.schema";
import { coreKeys } from "../keys";

export function listServicePricesQuery(params?: ListServicePricesQueryInput) {
	return queryOptions({
		queryKey: coreKeys.servicePrices(params),
		queryFn: () =>
			params ? listServicePricesFn({ data: params }) : listServicePricesFn(),
	});
}
