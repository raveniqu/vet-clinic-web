import { queryOptions } from "@tanstack/react-query";
import { encounterKeys } from "../keys";
import { getEncounterDocumentsInStore } from "../mocks/encounters.mock-store";

export function getEncounterDocumentsQuery(encounterId: number) {
	return queryOptions({
		queryKey: encounterKeys.documents(encounterId),
		queryFn: () => getEncounterDocumentsInStore({ encounterId }),
	});
}
