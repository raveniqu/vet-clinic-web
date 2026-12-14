import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CompleteEmergencyProfileInput } from "#/shared/schemas/queues/queue-inputs.schema";
import type { QueueMutationResponse } from "#/shared/schemas/queues/queue-responses.schema";
import { completeEmergencyProfileInStore } from "../mocks/queues.mock-store";
import { syncQueueBoardCache } from "./sync-queue-board-cache";

export interface UseCompleteEmergencyProfileMutationOptions {
	readonly suppressSuccessToast?: boolean;
}

export function useCompleteEmergencyProfileMutation(
	options?: UseCompleteEmergencyProfileMutationOptions,
) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CompleteEmergencyProfileInput) =>
			completeEmergencyProfileInStore(input),
		meta: {
			successToast: options?.suppressSuccessToast
				? undefined
				: (data) => {
						const result = data as QueueMutationResponse;
						return `บันทึกโปรไฟล์เจ้าของ ${result.queueEntry.ownerName} ครบถ้วนแล้ว`;
					},
		},
		onSuccess: async (result) => {
			await syncQueueBoardCache(queryClient, result.board);
		},
	});
}
