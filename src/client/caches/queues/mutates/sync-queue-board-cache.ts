import type { QueryClient } from "@tanstack/react-query";
import { appointmentKeys } from "#/client/caches/appointments/keys";
import { encounterKeys } from "#/client/caches/encounters/keys";
import type { QueueBoardResponse } from "#/shared/schemas/queues/queue-responses.schema";
import { queueKeys } from "../keys";

export async function syncQueueBoardCache(
	queryClient: QueryClient,
	board: QueueBoardResponse,
): Promise<void> {
	queryClient.setQueryData<QueueBoardResponse>(queueKeys.board(), board);
	await Promise.all([
		queryClient.invalidateQueries({
			queryKey: queueKeys.board(),
		}),
		queryClient.invalidateQueries({
			queryKey: appointmentKeys.board(),
		}),
		queryClient.invalidateQueries({
			queryKey: encounterKeys.lists(),
		}),
		queryClient.invalidateQueries({
			queryKey: encounterKeys.infiniteLists(),
		}),
		queryClient.invalidateQueries({
			queryKey: encounterKeys.summaries(),
		}),
	]);
}
