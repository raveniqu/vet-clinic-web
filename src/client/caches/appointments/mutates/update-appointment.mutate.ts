import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdateAppointmentInput } from "#/shared/schemas/appointments-old.schema";
import { updateAppointmentInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useUpdateAppointmentMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: UpdateAppointmentInput) =>
			updateAppointmentInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as Awaited<
					ReturnType<typeof updateAppointmentInStore>
				>;
				return `บันทึกการแก้ไขนัดหมาย ${result.appointment.appointmentNumber} แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentsSnapshot(queryClient, result.snapshot);
		},
	});
}
