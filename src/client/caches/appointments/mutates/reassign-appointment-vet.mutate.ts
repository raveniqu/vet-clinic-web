import { useMutation, useQueryClient } from "@tanstack/react-query";
import { coreKeys } from "#/client/caches/core/keys";
import type { ReassignAppointmentVetInput } from "#/shared/schemas/appointments/appointment-inputs.schema";
import type { AppointmentMutationResponse } from "#/shared/schemas/appointments/appointment-responses.schema";
import type { ClinicBusinessHourDto } from "#/shared/schemas/core/core-responses.schema";
import { reassignAppointmentVetInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentBoardSnapshot } from "./sync-appointment-board-cache";

export function useReassignAppointmentVetMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: ReassignAppointmentVetInput) => {
			const businessHours = queryClient.getQueryData<
				readonly ClinicBusinessHourDto[]
			>(coreKeys.clinicBusinessHours());
			return reassignAppointmentVetInStore(input, businessHours);
		},
		meta: {
			successToast: (data) => {
				const result = data as AppointmentMutationResponse;
				return `โอนย้ายสัตวแพทย์ของนัดหมาย ${result.appointment.appointmentNumber} แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentBoardSnapshot(queryClient, result.board);
		},
	});
}
