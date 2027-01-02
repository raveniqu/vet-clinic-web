import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { CompleteEncounterFollowUpInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { EncounterFollowUpMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { completeEncounterFollowUpInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useCompleteEncounterFollowUpMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CompleteEncounterFollowUpInput) =>
			completeEncounterFollowUpInStore(
				input,
				readMockActorFromQueryClient(queryClient),
			),
		meta: {
			successToast: (data) => {
				const result = data as EncounterFollowUpMutationResponse;
				return `บันทึกผลการติดตามสำหรับ ${result.followUp.petName} เสร็จสิ้นแล้ว`;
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
