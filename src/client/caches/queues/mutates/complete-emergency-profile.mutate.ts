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
						return result.queueEntry.registrationCompleteness === "COMPLETE"
							? `บันทึกโปรไฟล์เจ้าของและสัตว์เลี้ยงของ ${result.queueEntry.petName} ครบถ้วนแล้ว`
							: `อัปเดตข้อมูลเจ้าของของ ${result.queueEntry.petName} แล้ว (เหลือข้อมูลสัตว์เลี้ยง)`;
					},
		},
		onSuccess: async (result) => {
			await syncQueueBoardCache(queryClient, result.board);
		},
	});
}
