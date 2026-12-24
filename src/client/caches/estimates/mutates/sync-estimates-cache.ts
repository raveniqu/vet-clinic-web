import type { QueryClient } from "@tanstack/react-query";
import { encounterKeys } from "#/client/caches/encounters/keys";
import { estimateKeys } from "../keys";

export interface SyncEstimatesCacheOptions {
	readonly encounterId?: number | null;
	readonly costEstimateId?: number;
}

export async function syncEstimatesCache(
	queryClient: QueryClient,
	options?: SyncEstimatesCacheOptions,
): Promise<void> {
	const invalidations: Promise<void>[] = [
		queryClient.invalidateQueries({ queryKey: estimateKeys.all }),
	];

	if (options?.encounterId) {
		invalidations.push(
			queryClient.invalidateQueries({
				queryKey: encounterKeys.detail(options.encounterId),
			}),
		);
	}

	await Promise.all(invalidations);
}
