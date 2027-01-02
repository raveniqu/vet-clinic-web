import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { RecordAnesthesiaMonitoringLogInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { SurgeryRecordMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { recordAnesthesiaMonitoringLogInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useRecordAnesthesiaMonitoringLogMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: RecordAnesthesiaMonitoringLogInput) =>
			recordAnesthesiaMonitoringLogInStore(
				input,
				readMockActorFromQueryClient(queryClient),
			),
		meta: {
			successToast: (data) => {
				const result = data as SurgeryRecordMutationResponse;
				return `บันทึกสัญญาณชีพเฝ้าระวังยาสลบใน ${result.surgeryRecord.surgeryNumber} เรียบร้อยแล้ว`;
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
