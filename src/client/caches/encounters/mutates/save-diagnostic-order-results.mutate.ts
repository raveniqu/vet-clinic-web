import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { SaveDiagnosticOrderResultsInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { EncounterMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { saveDiagnosticOrderResultsInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useSaveDiagnosticOrderResultsMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: SaveDiagnosticOrderResultsInput) =>
			saveDiagnosticOrderResultsInStore(
				input,
				readMockActorFromQueryClient(queryClient),
			),
		meta: {
			successToast: (data) => {
				const result = data as EncounterMutationResponse;
				if (result.encounter.encounterStatus === "CLOSED") {
					return `บันทึกผลตรวจของ ${result.encounter.petName} ภายหลังปิดเคสเรียบร้อยแล้ว`;
				}
				return `บันทึกผลตรวจและไฟล์แนบของ ${result.encounter.petName} เรียบร้อยแล้ว`;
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
