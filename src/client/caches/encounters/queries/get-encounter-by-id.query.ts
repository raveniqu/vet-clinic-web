import { queryOptions } from "@tanstack/react-query";
import { ensureRealPatientsHydrated } from "#/client/caches/shared/real-patient-hydration";
import { encounterKeys } from "../keys";
import { getEncounterByIdInStore } from "../mocks/encounters.mock-store";

export function getEncounterByIdQuery(encounterId: number) {
	return queryOptions({
		queryKey: encounterKeys.detail(encounterId),
		queryFn: async () => {
			await ensureRealPatientsHydrated();
			return getEncounterByIdInStore(encounterId);
		},
	});
}
