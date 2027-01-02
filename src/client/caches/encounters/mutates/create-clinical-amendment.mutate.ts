import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { CreateClinicalAmendmentInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { ClinicalAmendmentMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { createClinicalAmendmentInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useCreateClinicalAmendmentMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreateClinicalAmendmentInput) =>
			createClinicalAmendmentInStore(
				input,
				readMockActorFromQueryClient(queryClient),
			),
		meta: {
			successToast: (data) => {
				const result = data as ClinicalAmendmentMutationResponse;
				return `บันทึกแก้ไขเพิ่มเติมเวชระเบียนของ ${result.encounter.petName} เรียบร้อยแล้ว`;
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
