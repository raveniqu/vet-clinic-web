import { useMutation, useQueryClient } from "@tanstack/react-query";
import { appointmentKeys } from "#/client/caches/appointments/keys";
import type { MarkAppointmentNoShowInput } from "#/shared/schemas/queues/queue-inputs.schema";
import type {
	QueueBoardResponse,
	QueueTodayAppointmentDto,
} from "#/shared/schemas/queues/queue-responses.schema";
import { markAppointmentNoShowInStore } from "../mocks/queues.mock-store";
import { syncQueueBoardCache } from "./sync-queue-board-cache";

export function useMarkAppointmentNoShowMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: MarkAppointmentNoShowInput) =>
			markAppointmentNoShowInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as {
					appointment: QueueTodayAppointmentDto;
					board: QueueBoardResponse;
				};
				return `บันทึกไม่มาตามนัด ${result.appointment.appointmentNumber} (${result.appointment.petName}) แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await Promise.all([
				syncQueueBoardCache(queryClient, result.board),
				queryClient.invalidateQueries({ queryKey: appointmentKeys.board() }),
			]);
		},
	});
}
