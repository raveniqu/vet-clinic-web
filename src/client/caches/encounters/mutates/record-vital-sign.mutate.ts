import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { RecordVitalSignInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { EncounterMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { recordVitalSignInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useRecordVitalSignMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: RecordVitalSignInput) =>
			recordVitalSignInStore(input, readMockActorFromQueryClient(queryClient)),
		meta: {
			successToast: (data) => {
				const result = data as EncounterMutationResponse;
				return `บันทึกสัญญาณชีพของ ${result.encounter.petName} เรียบร้อยแล้ว`;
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
