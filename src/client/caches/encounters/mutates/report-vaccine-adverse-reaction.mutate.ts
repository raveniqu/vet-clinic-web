import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { EncounterReportVaccineAdverseReactionInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { EncounterMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { reportEncounterVaccineAdverseReactionInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useReportVaccineAdverseReactionMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: EncounterReportVaccineAdverseReactionInput) =>
			reportEncounterVaccineAdverseReactionInStore(
				input,
				readMockActorFromQueryClient(queryClient),
			),
		meta: {
			successToast: (data) => {
				const result = data as EncounterMutationResponse;
				return `บันทึกอาการไม่พึงประสงค์หลังฉีดวัคซีนของ ${result.encounter.petName} เรียบร้อยแล้ว`;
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
