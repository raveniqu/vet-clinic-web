import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { EncounterDeactivatePetMedicalAlertInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import { deactivateEncounterMedicalAlertInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useDeactivateEncounterMedicalAlertMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: EncounterDeactivatePetMedicalAlertInput) =>
			deactivateEncounterMedicalAlertInStore(
				input,
				readMockActorFromQueryClient(queryClient),
			),
		meta: {
			successToast: "ปิดใช้งานข้อควรระวังทางการแพทย์เรียบร้อยแล้ว",
		},
		onSuccess: async (result) => {
			await syncEncountersCache(queryClient, {
				encounterId: result.encounter.encounterId,
				petId: result.encounter.petId,
			});
		},
	});
}
