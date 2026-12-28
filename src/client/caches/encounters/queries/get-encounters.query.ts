import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { ensureRealPatientsHydrated } from "#/client/caches/shared/real-patient-hydration";
import type { EncounterListQueryInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import { encounterKeys } from "../keys";
import { getEncountersListInStore } from "../mocks/encounters.mock-store";

export function getEncountersQuery(params: EncounterListQueryInput) {
	return queryOptions({
		queryKey: encounterKeys.list(params),
		queryFn: async () => {
			await ensureRealPatientsHydrated();
			return getEncountersListInStore(params);
		},
	});
}

export function getEncountersInfiniteQuery(
	params: Omit<EncounterListQueryInput, "page">,
) {
	return infiniteQueryOptions({
		queryKey: encounterKeys.infiniteList(params),
		initialPageParam: 1,
		queryFn: async ({ pageParam }) => {
			await ensureRealPatientsHydrated();
			return getEncountersListInStore({
				...params,
				page: pageParam,
			});
		},
		getNextPageParam: (lastPage) =>
			lastPage.hasNext ? lastPage.page + 1 : undefined,
	});
}
