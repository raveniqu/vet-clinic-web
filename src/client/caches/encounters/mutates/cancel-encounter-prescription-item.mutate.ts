import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CancelEncounterPrescriptionItemInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { EncounterMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { cancelEncounterPrescriptionItemInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useCancelEncounterPrescriptionItemMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CancelEncounterPrescriptionItemInput) =>
			cancelEncounterPrescriptionItemInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as EncounterMutationResponse;
				return `ยกเลิกรายการยาในใบสั่งยาของ ${result.encounter.petName} เรียบร้อยแล้ว`;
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
