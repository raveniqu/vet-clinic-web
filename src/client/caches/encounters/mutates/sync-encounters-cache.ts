import type { QueryClient } from "@tanstack/react-query";
import { appointmentKeys } from "#/client/caches/appointments/keys";
import { queueKeys } from "#/client/caches/queues/keys";
import { encounterKeys } from "../keys";

export async function syncEncountersCache(
	queryClient: QueryClient,
): Promise<void> {
	await Promise.all([
		queryClient.invalidateQueries({ queryKey: encounterKeys.lists() }),
		queryClient.invalidateQueries({ queryKey: encounterKeys.infiniteLists() }),
		queryClient.invalidateQueries({ queryKey: encounterKeys.summaries() }),
		queryClient.invalidateQueries({ queryKey: queueKeys.board() }),
		queryClient.invalidateQueries({ queryKey: appointmentKeys.board() }),
	]);
}
