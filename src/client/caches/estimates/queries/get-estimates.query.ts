import { queryOptions } from "@tanstack/react-query";
import type { EstimateListQueryInput } from "#/shared/schemas/estimates/estimate-inputs.schema";
import { estimateKeys } from "../keys";
import { listCostEstimatesInStore } from "../mocks/estimates.mock-store";

export function getEstimatesQuery(params: EstimateListQueryInput) {
	return queryOptions({
		queryKey: estimateKeys.list(params),
		queryFn: () => listCostEstimatesInStore(params),
	});
}
