import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { CancelEncounterFollowUpInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { EncounterFollowUpMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { cancelEncounterFollowUpInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useCancelEncounterFollowUpMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CancelEncounterFollowUpInput) =>
			cancelEncounterFollowUpInStore(
				input,
				readMockActorFromQueryClient(queryClient),
			),
		meta: {
			successToast: (data) => {
				const result = data as EncounterFollowUpMutationResponse;
				return `ยกเลิกรายการติดตามผลสำหรับ ${result.followUp.petName} เรียบร้อยแล้ว`;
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
