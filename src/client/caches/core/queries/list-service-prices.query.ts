import { queryOptions } from "@tanstack/react-query";
import { coreKeys } from "../keys";
import {
	getCorePricesSnapshot,
	listCoreServicePrices,
} from "../mocks/core.mock-store";

export function listServicePricesQuery() {
	return queryOptions({
		queryKey: coreKeys.servicePrices(),
		queryFn: () => listCoreServicePrices(),
		initialData: () => getCorePricesSnapshot(),
	});
}
