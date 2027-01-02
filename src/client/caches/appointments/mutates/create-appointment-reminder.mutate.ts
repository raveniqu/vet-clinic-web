import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { CreateAppointmentReminderInput } from "#/shared/schemas/appointments/appointment-inputs.schema";
import type {
	AppointmentBoardResponse,
	AppointmentReminderItemDto,
} from "#/shared/schemas/appointments/appointment-responses.schema";
import { createAppointmentReminderInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentBoardSnapshot } from "./sync-appointment-board-cache";

export function useCreateAppointmentReminderMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreateAppointmentReminderInput) =>
			createAppointmentReminderInStore(
				input,
				readMockActorFromQueryClient(queryClient),
			),
		meta: {
			successToast: (data) => {
				const result = data as {
					reminder: AppointmentReminderItemDto;
					board: AppointmentBoardResponse;
				};
				if (result.reminder.deliveryStatus === "BLOCKED_NO_CONSENT") {
					return "ระบบบันทึกคำขอแล้ว แต่ระงับการส่งอัตโนมัติเนื่องจากลูกค้าไม่รับข้อความ";
				}
				if (result.reminder.deliveryStatus === "PENDING") {
					return "ตั้งเวลาส่งข้อความแจ้งเตือนล่วงหน้าแล้ว";
				}
				return result.reminder.channel === "PHONE"
					? "บันทึกผลการโทรติดต่อนัดหมายแล้ว"
					: "ส่งข้อความแจ้งเตือนนัดหมายแล้ว";
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentBoardSnapshot(queryClient, result.board);
		},
	});
}
