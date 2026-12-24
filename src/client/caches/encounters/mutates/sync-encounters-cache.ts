import type { QueryClient } from "@tanstack/react-query";
import { appointmentKeys } from "#/client/caches/appointments/keys";
import { estimateKeys } from "#/client/caches/estimates/keys";
import { ownersKeys } from "#/client/caches/owners/keys";
import { petsKeys } from "#/client/caches/pets/keys";
import { pharmacyKeys } from "#/client/caches/pharmacy/keys";
import { queueKeys } from "#/client/caches/queues/keys";
import { encounterKeys } from "../keys";

export interface SyncEncountersCacheOptions {
	readonly encounterId?: number;
	readonly petId?: number;
	readonly ownerId?: number;
	readonly syncPetRecordStatus?: boolean;
	readonly syncEstimates?: boolean;
}

export async function syncEncountersCache(
	queryClient: QueryClient,
	options?: SyncEncountersCacheOptions,
): Promise<void> {
	const invalidations: Promise<void>[] = [
		queryClient.invalidateQueries({ queryKey: encounterKeys.lists() }),
		queryClient.invalidateQueries({ queryKey: encounterKeys.infiniteLists() }),
		queryClient.invalidateQueries({ queryKey: encounterKeys.summaries() }),
		queryClient.invalidateQueries({ queryKey: encounterKeys.petTargets() }),
		queryClient.invalidateQueries({ queryKey: queueKeys.board() }),
		queryClient.invalidateQueries({ queryKey: appointmentKeys.board() }),
		queryClient.invalidateQueries({ queryKey: pharmacyKeys.all }),
		options?.encounterId
			? queryClient.invalidateQueries({
					queryKey: encounterKeys.detail(options.encounterId),
				})
			: queryClient.invalidateQueries({ queryKey: encounterKeys.details() }),
	];

	if (options?.petId) {
		invalidations.push(
			queryClient.invalidateQueries({
				queryKey: petsKeys.allergyRecords(options.petId),
			}),
			queryClient.invalidateQueries({
				queryKey: petsKeys.vaccineBook(options.petId),
			}),
		);

		if (options.syncPetRecordStatus) {
			invalidations.push(
				queryClient.invalidateQueries({
					queryKey: petsKeys.detail(options.petId),
					exact: true,
				}),
				queryClient.invalidateQueries({
					queryKey: petsKeys.weights(options.petId),
				}),
				queryClient.invalidateQueries({ queryKey: petsKeys.lists() }),
			);
		}
	}

	if (options?.ownerId) {
		invalidations.push(
			queryClient.invalidateQueries({
				queryKey: ownersKeys.detail(options.ownerId),
				exact: true,
			}),
		);
	}

	if (options?.syncEstimates) {
		invalidations.push(
			queryClient.invalidateQueries({ queryKey: estimateKeys.all }),
		);
	}

	await Promise.all(invalidations);
}
