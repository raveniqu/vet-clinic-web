import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { StartSurgeryRecordInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { SurgeryRecordMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { startSurgeryRecordInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useStartSurgeryRecordMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: StartSurgeryRecordInput) =>
			startSurgeryRecordInStore(
				input,
				readMockActorFromQueryClient(queryClient),
			),
		meta: {
			successToast: (data) => {
				const result = data as SurgeryRecordMutationResponse;
				return `เปิดบันทึกการผ่าตัดและหัตถการ ${result.surgeryRecord.surgeryNumber} พร้อมเชื่อมค่าบริการเรียบร้อยแล้ว`;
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
