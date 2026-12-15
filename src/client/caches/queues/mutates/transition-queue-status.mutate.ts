import { useMutation, useQueryClient } from "@tanstack/react-query";
import { appointmentKeys } from "#/client/caches/appointments/keys";
import type { QueueStatusDto } from "#/shared/schemas/queues/queue-enums.schema";
import type { TransitionQueueStatusInput } from "#/shared/schemas/queues/queue-inputs.schema";
import type { QueueMutationResponse } from "#/shared/schemas/queues/queue-responses.schema";
import { transitionQueueStatusInStore } from "../mocks/queues.mock-store";
import { syncQueueBoardCache } from "./sync-queue-board-cache";

const TRANSITION_LABELS: Record<QueueStatusDto, string> = {
	WAITING: "ส่งกลับเข้าคิวรอเรียก",
	IN_SERVICE: "ส่งเข้าห้องตรวจ",
	ON_HOLD: "รอผลตรวจ",
	COMPLETED: "ปิดคิวเสร็จสิ้น",
	CANCELLED: "ยกเลิกคิว",
};

export function useTransitionQueueStatusMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: TransitionQueueStatusInput) =>
			transitionQueueStatusInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as QueueMutationResponse;
				const actionLabel = TRANSITION_LABELS[result.queueEntry.queueStatus];
				return `${result.queueEntry.queueNumber} (${result.queueEntry.petName}): ${actionLabel}แล้ว`;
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
