import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CancelAppointmentInput } from "#/shared/schemas/appointments-old.schema";
import { cancelAppointmentInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useCancelAppointmentMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: CancelAppointmentInput) =>
			cancelAppointmentInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as Awaited<
					ReturnType<typeof cancelAppointmentInStore>
				>;
				return `ยกเลิกนัดหมาย ${result.appointment.appointmentNumber} แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentsSnapshot(queryClient, result.snapshot);
		},
	});
}
