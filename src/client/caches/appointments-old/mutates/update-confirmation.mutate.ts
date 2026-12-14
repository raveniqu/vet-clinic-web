import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdateConfirmationInput } from "#/shared/schemas/appointments-old.schema";
import { updateConfirmationInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useUpdateConfirmationMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: UpdateConfirmationInput) =>
			updateConfirmationInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as Awaited<
					ReturnType<typeof updateConfirmationInStore>
				>;
				return `อัปเดตผลการยืนยันนัด ${result.appointment.appointmentNumber} แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentsSnapshot(queryClient, result.snapshot);
		},
	});
}
