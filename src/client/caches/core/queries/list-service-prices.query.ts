import { queryOptions } from "@tanstack/react-query";
import { listServicePricesFn } from "#/server-functions/core/list-service-prices.fn";
import { coreKeys } from "../keys";

export function listServicePricesQuery() {
	return queryOptions({
		queryKey: coreKeys.servicePrices(),
		queryFn: () => listServicePricesFn(),
	});
}
