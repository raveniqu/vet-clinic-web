import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { AdvanceDiagnosticOrderStatusInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { EncounterMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { advanceDiagnosticOrderStatusInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useAdvanceDiagnosticOrderStatusMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: AdvanceDiagnosticOrderStatusInput) =>
			advanceDiagnosticOrderStatusInStore(
				input,
				readMockActorFromQueryClient(queryClient),
			),
		meta: {
			successToast: (data) => {
				const result = data as EncounterMutationResponse;
				return `อัปเดตความคืบหน้าสิ่งส่งตรวจของ ${result.encounter.petName} เรียบร้อยแล้ว`;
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
