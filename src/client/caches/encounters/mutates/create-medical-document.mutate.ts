import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { CreateMedicalDocumentInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { MedicalDocumentMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { createMedicalDocumentInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useCreateMedicalDocumentMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreateMedicalDocumentInput) =>
			createMedicalDocumentInStore(
				input,
				readMockActorFromQueryClient(queryClient),
			),
		meta: {
			successToast: (data) => {
				const result = data as MedicalDocumentMutationResponse;
				return `ออกเอกสารทางการแพทย์ ${result.document.documentNumber} เรียบร้อยแล้ว`;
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
