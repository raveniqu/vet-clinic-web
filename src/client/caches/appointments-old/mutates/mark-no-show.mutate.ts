import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { MarkNoShowInput } from "#/shared/schemas/appointments-old.schema";
import { markNoShowInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useMarkNoShowMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: MarkNoShowInput) => markNoShowInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as Awaited<ReturnType<typeof markNoShowInStore>>;
				return `บันทึกไม่มาตามนัดสำหรับ ${result.appointment.appointmentNumber} แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentsSnapshot(queryClient, result.snapshot);
		},
	});
}
