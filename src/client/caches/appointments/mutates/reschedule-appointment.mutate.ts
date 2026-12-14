import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { RescheduleAppointmentInput } from "#/shared/schemas/appointments-old.schema";
import { rescheduleAppointmentInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useRescheduleAppointmentMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: RescheduleAppointmentInput) =>
			rescheduleAppointmentInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as Awaited<
					ReturnType<typeof rescheduleAppointmentInStore>
				>;
				return `เลื่อนนัดเป็น ${result.newAppointment.appointmentNumber} แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentsSnapshot(queryClient, result.snapshot);
		},
	});
}
