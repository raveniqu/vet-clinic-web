import { queryOptions } from "@tanstack/react-query";
import { ensureRealPatientsHydrated } from "#/client/caches/shared/real-patient-hydration";
import { encounterKeys } from "../keys";
import { getEncountersSummaryInStore } from "../mocks/encounters.mock-store";

export function getEncountersSummaryQuery() {
	return queryOptions({
		queryKey: encounterKeys.summary(),
		queryFn: async () => {
			await ensureRealPatientsHydrated();
			return getEncountersSummaryInStore();
		},
	});
}
