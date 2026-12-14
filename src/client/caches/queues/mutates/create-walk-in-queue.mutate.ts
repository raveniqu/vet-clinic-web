import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateWalkInQueueInput } from "#/shared/schemas/queues/queue-inputs.schema";
import type { QueueMutationResponse } from "#/shared/schemas/queues/queue-responses.schema";
import { createWalkInQueueInStore } from "../mocks/queues.mock-store";
import { syncQueueBoardCache } from "./sync-queue-board-cache";

export function useCreateWalkInQueueMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreateWalkInQueueInput) =>
			createWalkInQueueInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as QueueMutationResponse;
				return `ออกบัตรคิว ${result.queueEntry.queueNumber} (${result.queueEntry.petName}) เรียบร้อยแล้ว`;
			},
		},
		onSuccess: async (result) => {
			await syncQueueBoardCache(queryClient, result.board);
		},
	});
}
