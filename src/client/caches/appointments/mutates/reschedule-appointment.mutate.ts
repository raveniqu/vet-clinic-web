import { useMutation, useQueryClient } from "@tanstack/react-query";
import { coreKeys } from "#/client/caches/core/keys";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { RescheduleAppointmentInput } from "#/shared/schemas/appointments/appointment-inputs.schema";
import type { AppointmentMutationResponse } from "#/shared/schemas/appointments/appointment-responses.schema";
import type { ClinicBusinessHourDto } from "#/shared/schemas/core/core-responses.schema";
import { rescheduleAppointmentInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentBoardSnapshot } from "./sync-appointment-board-cache";

export function useRescheduleAppointmentMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: RescheduleAppointmentInput) => {
			const businessHours = queryClient.getQueryData<
				readonly ClinicBusinessHourDto[]
			>(coreKeys.clinicBusinessHours());
			return rescheduleAppointmentInStore(
				input,
				businessHours,
				readMockActorFromQueryClient(queryClient),
			);
		},
		meta: {
			successToast: (data) => {
				const result = data as AppointmentMutationResponse;
				return `เลื่อนนัดหมายเป็น ${result.appointment.appointmentNumber} (${result.appointment.petName}) แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentBoardSnapshot(queryClient, result.board);
		},
	});
}
