import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateMedicalDocumentInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { MedicalDocumentMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { encounterKeys } from "../keys";
import { createMedicalDocumentInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useCreateMedicalDocumentMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreateMedicalDocumentInput) =>
			createMedicalDocumentInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as MedicalDocumentMutationResponse;
				return `ออกเอกสารทางการแพทย์ ${result.document.documentNumber} เรียบร้อยแล้ว`;
			},
		},
		onSuccess: async (result) => {
			await Promise.all([
				syncEncountersCache(queryClient, {
					encounterId: result.encounter.encounterId,
					petId: result.encounter.petId,
				}),
				queryClient.invalidateQueries({
					queryKey: encounterKeys.documents(result.encounter.encounterId),
				}),
			]);
		},
	});
}
