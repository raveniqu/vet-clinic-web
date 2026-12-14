import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdateAppointmentInput } from "#/shared/schemas/appointments/appointment-inputs.schema";
import type { AppointmentMutationResponse } from "#/shared/schemas/appointments/appointment-responses.schema";
import { updateAppointmentInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentBoardSnapshot } from "./sync-appointment-board-cache";

export function useUpdateAppointmentMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdateAppointmentInput) =>
			updateAppointmentInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as AppointmentMutationResponse;
				return `อัปเดตรายละเอียดนัดหมาย ${result.appointment.appointmentNumber} แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentBoardSnapshot(queryClient, result.board);
		},
	});
}
