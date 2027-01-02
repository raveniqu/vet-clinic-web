import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { CreateTreatmentConsentInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { TreatmentConsentMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { createTreatmentConsentInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useCreateTreatmentConsentMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreateTreatmentConsentInput) =>
			createTreatmentConsentInStore(
				input,
				readMockActorFromQueryClient(queryClient),
			),
		meta: {
			successToast: (data) => {
				const result = data as TreatmentConsentMutationResponse;
				const statusLabel = result.consent.isGranted
					? "เจ้าของลงนามยินยอมแล้ว"
					: "บันทึกผลเจ้าของไม่ยินยอมแล้ว";
				return `บันทึกใบยินยอม ${result.consent.consentNumber} (${statusLabel}) เรียบร้อยแล้ว`;
			},
		},
		onSuccess: async (result) => {
			await syncEncountersCache(queryClient, {
				encounterId: result.encounter.encounterId,
				petId: result.encounter.petId,
				syncEstimates: result.consent.costEstimateId !== null,
			});
		},
	});
}
