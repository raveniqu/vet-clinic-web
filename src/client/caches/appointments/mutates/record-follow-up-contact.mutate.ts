import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { RecordFollowUpContactInput } from "#/shared/schemas/appointments/appointment-inputs.schema";
import type { FollowUpMutationResponse } from "#/shared/schemas/appointments/appointment-responses.schema";
import { recordFollowUpContactInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentBoardSnapshot } from "./sync-appointment-board-cache";

export function useRecordFollowUpContactMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: RecordFollowUpContactInput) =>
			recordFollowUpContactInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as FollowUpMutationResponse;
				return result.followUp.status === "COMPLETED"
					? `บันทึกผลการติดต่อและปิดเคส ${result.followUp.petName} แล้ว`
					: `บันทึกผลการติดต่อติดตาม ${result.followUp.petName} แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentBoardSnapshot(queryClient, result.board);
		},
	});
}
