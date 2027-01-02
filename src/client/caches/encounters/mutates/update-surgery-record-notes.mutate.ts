import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { UpdateSurgeryRecordNotesInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { SurgeryRecordMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { updateSurgeryRecordNotesInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useUpdateSurgeryRecordNotesMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdateSurgeryRecordNotesInput) =>
			updateSurgeryRecordNotesInStore(
				input,
				readMockActorFromQueryClient(queryClient),
			),
		meta: {
			successToast: (data) => {
				const result = data as SurgeryRecordMutationResponse;
				return `อัปเดตรายละเอียดบันทึกผ่าตัด ${result.surgeryRecord.surgeryNumber} เรียบร้อยแล้ว`;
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
