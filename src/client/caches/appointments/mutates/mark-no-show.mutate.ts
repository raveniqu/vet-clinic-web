import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { MarkNoShowInput } from "#/shared/schemas/appointments/appointment-inputs.schema";
import type { AppointmentMutationResponse } from "#/shared/schemas/appointments/appointment-responses.schema";
import { markNoShowInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentBoardSnapshot } from "./sync-appointment-board-cache";

export function useMarkNoShowMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: MarkNoShowInput) => markNoShowInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as AppointmentMutationResponse;
				return `บันทึกไม่มาตามนัด ${result.appointment.appointmentNumber} (${result.appointment.petName}) แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentBoardSnapshot(queryClient, result.board);
		},
	});
}
