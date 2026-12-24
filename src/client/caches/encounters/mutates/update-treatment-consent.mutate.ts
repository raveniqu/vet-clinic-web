import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdateTreatmentConsentInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { TreatmentConsentMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { updateTreatmentConsentInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useUpdateTreatmentConsentMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdateTreatmentConsentInput) =>
			updateTreatmentConsentInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as TreatmentConsentMutationResponse;
				return `อัปเดตใบยินยอมและหลักฐานลายเซ็น ${result.consent.consentNumber} เรียบร้อยแล้ว`;
			},
		},
		onSuccess: async (result) => {
			await syncEncountersCache(queryClient, {
				encounterId: result.encounter.encounterId,
				petId: result.encounter.petId,
				syncEstimates: true,
			});
		},
	});
}
