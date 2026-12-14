import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateAppointmentInput } from "#/shared/schemas/appointments/appointment-inputs.schema";
import type { AppointmentMutationResponse } from "#/shared/schemas/appointments/appointment-responses.schema";
import { createAppointmentInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentBoardSnapshot } from "./sync-appointment-board-cache";

export function useCreateAppointmentMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreateAppointmentInput) =>
			createAppointmentInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as AppointmentMutationResponse;
				return `สร้างนัดหมาย ${result.appointment.appointmentNumber} (${result.appointment.petName}) แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentBoardSnapshot(queryClient, result.board);
		},
	});
}
