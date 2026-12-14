import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateAppointmentInput } from "#/shared/schemas/appointments-old.schema";
import { createAppointmentInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useCreateAppointmentMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: CreateAppointmentInput) =>
			createAppointmentInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as Awaited<
					ReturnType<typeof createAppointmentInStore>
				>;
				return `สร้างนัดหมาย ${result.appointment.appointmentNumber} (${result.appointment.petName}) แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentsSnapshot(queryClient, result.snapshot);
		},
	});
}
