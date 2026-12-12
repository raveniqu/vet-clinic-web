import type { QueryClient } from "@tanstack/react-query";
import type { QueueBoardResponse } from "#/shared/schemas/queues/queue-responses.schema";
import { queueKeys } from "../keys";

export async function syncQueueBoardCache(
	queryClient: QueryClient,
	board: QueueBoardResponse,
): Promise<void> {
	queryClient.setQueryData<QueueBoardResponse>(queueKeys.board(), board);
	await queryClient.invalidateQueries({
		queryKey: queueKeys.board(),
	});
}
