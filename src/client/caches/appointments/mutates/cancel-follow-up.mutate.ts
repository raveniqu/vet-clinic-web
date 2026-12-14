import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CancelFollowUpInput } from "#/shared/schemas/appointments/appointment-inputs.schema";
import type { FollowUpMutationResponse } from "#/shared/schemas/appointments/appointment-responses.schema";
import { cancelFollowUpInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentBoardSnapshot } from "./sync-appointment-board-cache";

export function useCancelFollowUpMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CancelFollowUpInput) => cancelFollowUpInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as FollowUpMutationResponse;
				return `ปิดรายการติดตาม ${result.followUp.petName} แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentBoardSnapshot(queryClient, result.board);
		},
	});
}
