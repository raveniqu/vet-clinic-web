import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { CancelAppointmentInput } from "#/shared/schemas/appointments/appointment-inputs.schema";
import type { AppointmentMutationResponse } from "#/shared/schemas/appointments/appointment-responses.schema";
import { cancelAppointmentInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentBoardSnapshot } from "./sync-appointment-board-cache";

export function useCancelAppointmentMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CancelAppointmentInput) =>
			cancelAppointmentInStore(
				input,
				readMockActorFromQueryClient(queryClient),
			),
		meta: {
			successToast: (data) => {
				const result = data as AppointmentMutationResponse;
				return `ยกเลิกนัดหมาย ${result.appointment.appointmentNumber} แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentBoardSnapshot(queryClient, result.board);
		},
	});
}
