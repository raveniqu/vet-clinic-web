import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { TransitionQueueStatusInput } from "#/shared/schemas/appointments-old.schema";
import { transitionQueueStatusInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

const TRANSITION_LABELS: Record<
	TransitionQueueStatusInput["targetStatus"],
	string
> = {
	WAITING: "ส่งกลับเข้าคิวรอเรียก",
	IN_SERVICE: "ส่งเข้าห้องตรวจ",
	ON_HOLD: "พักคิวชั่วคราว",
	SKIPPED: "ข้ามคิวชั่วคราว",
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
				const result = data as Awaited<
					ReturnType<typeof transitionQueueStatusInStore>
				>;
				const actionLabel = TRANSITION_LABELS[result.queueEntry.queueStatus];
				return `${result.queueEntry.queueNumber} (${result.queueEntry.petName}): ${actionLabel}แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentsSnapshot(queryClient, result.snapshot);
		},
	});
}
