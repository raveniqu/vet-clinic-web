import { queryOptions } from "@tanstack/react-query";
import { estimateKeys } from "../keys";
import {
	getCostEstimatesByEncounterInStore,
	getCostEstimatesByEncounterSync,
} from "../mocks/estimates.mock-store";

export function getEncounterEstimatesQuery(encounterId: number) {
	return queryOptions({
		queryKey: estimateKeys.byEncounter(encounterId),
		queryFn: () => getCostEstimatesByEncounterInStore(encounterId),
		initialData: () => getCostEstimatesByEncounterSync(encounterId),
	});
}
