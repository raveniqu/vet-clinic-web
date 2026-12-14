import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateEmergencyWalkInInput } from "#/shared/schemas/queues/queue-inputs.schema";
import type { QueueMutationResponse } from "#/shared/schemas/queues/queue-responses.schema";
import { createEmergencyWalkInInStore } from "../mocks/queues.mock-store";
import { syncQueueBoardCache } from "./sync-queue-board-cache";

export function useCreateEmergencyWalkInMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreateEmergencyWalkInInput) =>
			createEmergencyWalkInInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as QueueMutationResponse;
				return `เปิดคิวฉุกเฉิน ${result.queueEntry.queueNumber} (${result.queueEntry.petName}) แล้ว — โปรดเติมประวัติเพิ่มเติมภายหลัง`;
			},
		},
		onSuccess: async (result) => {
			await syncQueueBoardCache(queryClient, result.board);
		},
	});
}
