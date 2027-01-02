import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { CloseEncounterInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { EncounterMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { closeEncounterInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useCloseEncounterMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CloseEncounterInput) =>
			closeEncounterInStore(input, readMockActorFromQueryClient(queryClient)),
		meta: {
			successToast: (data) => {
				const result = data as EncounterMutationResponse;
				return `ลงนามปิดเคส ${result.encounter.encounterNumber} (${result.encounter.petName}) เรียบร้อยแล้ว`;
			},
		},
		onSuccess: async (result) => {
			await syncEncountersCache(queryClient, {
				encounterId: result.encounter.encounterId,
				petId: result.encounter.petId,
			});
		},
	});
}
