import { queryOptions } from "@tanstack/react-query";
import { encounterKeys } from "../keys";
import { getEncountersSummaryInStore } from "../mocks/encounters.mock-store";

export function getEncountersSummaryQuery() {
	return queryOptions({
		queryKey: encounterKeys.summary(),
		queryFn: () => getEncountersSummaryInStore(),
	});
}
