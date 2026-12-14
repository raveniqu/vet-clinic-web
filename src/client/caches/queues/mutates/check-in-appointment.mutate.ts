import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CheckInAppointmentInput } from "#/shared/schemas/queues/queue-inputs.schema";
import type { QueueMutationResponse } from "#/shared/schemas/queues/queue-responses.schema";
import { checkInAppointmentInStore } from "../mocks/queues.mock-store";
import { syncQueueBoardCache } from "./sync-queue-board-cache";

export function useCheckInAppointmentMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CheckInAppointmentInput) =>
			checkInAppointmentInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as QueueMutationResponse;
				return `เช็คอินออกบัตรคิว ${result.queueEntry.queueNumber} (${result.queueEntry.petName}) แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await syncQueueBoardCache(queryClient, result.board);
		},
	});
}
