import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ReceiveEncounterFromQueueInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { EncounterMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { receiveEncounterFromQueueInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useReceiveEncounterFromQueueMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: ReceiveEncounterFromQueueInput) =>
			receiveEncounterFromQueueInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as EncounterMutationResponse;
				return `เปิดเคสตรวจรักษา ${result.encounter.encounterNumber} (${result.encounter.petName}) เรียบร้อยแล้ว`;
			},
		},
		onSuccess: async () => {
			await syncEncountersCache(queryClient);
		},
	});
}
