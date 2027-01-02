import { useMutation, useQueryClient } from "@tanstack/react-query";
import { closeEncounterFromAppointmentInStore } from "#/client/caches/encounters/mocks/encounters.mock-store";
import type { CompleteAppointmentInput } from "#/shared/schemas/appointments/appointment-inputs.schema";
import type { AppointmentMutationResponse } from "#/shared/schemas/appointments/appointment-responses.schema";
import { applyAppointmentBoardSnapshot } from "./sync-appointment-board-cache";

export function useCompleteAppointmentMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CompleteAppointmentInput) =>
			closeEncounterFromAppointmentInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as AppointmentMutationResponse;
				return `ปิดเคสนัดหมาย ${result.appointment.appointmentNumber} (${result.appointment.petName}) เรียบร้อยแล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentBoardSnapshot(queryClient, result.board, {
				syncEncounters: true,
			});
		},
	});
}
