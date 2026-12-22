import { queryOptions } from "@tanstack/react-query";
import type { EncounterPetNavigationTargetQueryInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import { encounterKeys } from "../keys";
import { getPetEncounterNavigationTargetInStore } from "../mocks/encounters.mock-store";

export function getPetEncounterNavigationTargetQuery(
	params: EncounterPetNavigationTargetQueryInput,
) {
	return queryOptions({
		queryKey: encounterKeys.petTarget(params.petId, params.encounterCode),
		queryFn: () => getPetEncounterNavigationTargetInStore(params),
	});
}
