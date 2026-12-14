import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdateQueueEntryInput } from "#/shared/schemas/queues/queue-inputs.schema";
import type { QueueMutationResponse } from "#/shared/schemas/queues/queue-responses.schema";
import { updateQueueEntryInStore } from "../mocks/queues.mock-store";
import { syncQueueBoardCache } from "./sync-queue-board-cache";

export function useUpdateQueueEntryMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: UpdateQueueEntryInput) =>
			updateQueueEntryInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as QueueMutationResponse;
				return `บันทึกการแก้ไขคิว ${result.queueEntry.queueNumber} (${result.queueEntry.petName}) แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await syncQueueBoardCache(queryClient, result.board);
		},
	});
}
