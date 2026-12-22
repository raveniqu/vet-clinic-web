import { queryOptions } from "@tanstack/react-query";
import { encounterKeys } from "../keys";
import { getEncounterByIdInStore } from "../mocks/encounters.mock-store";

export function getEncounterByIdQuery(encounterId: number) {
	return queryOptions({
		queryKey: encounterKeys.detail(encounterId),
		queryFn: () => getEncounterByIdInStore(encounterId),
	});
}
