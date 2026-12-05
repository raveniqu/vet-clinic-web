import { queryOptions } from "@tanstack/react-query";
import {
	getCorePricesSnapshot,
	listCoreServicePrices,
} from "../core.mock-store";
import { coreKeys } from "../keys";

export function listServicePricesQuery() {
	return queryOptions({
		queryKey: coreKeys.servicePrices(),
		queryFn: () => listCoreServicePrices(),
		initialData: () => getCorePricesSnapshot(),
	});
}
