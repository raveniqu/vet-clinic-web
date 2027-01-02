import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { RemoveAnesthesiaMonitoringLogInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import { removeAnesthesiaMonitoringLogInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useRemoveAnesthesiaMonitoringLogMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: RemoveAnesthesiaMonitoringLogInput) =>
			removeAnesthesiaMonitoringLogInStore(
				input,
				readMockActorFromQueryClient(queryClient),
			),
		meta: {
			successToast: "ลบแถวบันทึกเฝ้าระวังสัญญาณชีพเรียบร้อยแล้ว",
		},
		onSuccess: async (result) => {
			await syncEncountersCache(queryClient, {
				encounterId: result.encounter.encounterId,
				petId: result.encounter.petId,
			});
		},
	});
}
