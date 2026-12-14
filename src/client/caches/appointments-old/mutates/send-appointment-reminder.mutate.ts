import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateAppointmentReminderInput } from "#/shared/schemas/appointments-old.schema";
import { sendAppointmentReminderInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useSendAppointmentReminderMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: CreateAppointmentReminderInput) =>
			sendAppointmentReminderInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as Awaited<
					ReturnType<typeof sendAppointmentReminderInStore>
				>;
				return result.reminder.deliveryStatus === "BLOCKED_NO_CONSENT"
					? "ระงับการส่งข้อความอัตโนมัติเนื่องจากลูกค้าไม่รับข้อความ (บันทึกประวัติแล้ว)"
					: "บันทึกและส่งข้อความแจ้งเตือนนัดหมายแล้ว";
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentsSnapshot(queryClient, result.snapshot);
		},
	});
}
