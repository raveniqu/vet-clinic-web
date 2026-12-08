import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { getPetsQuery } from "#/client/caches/pets/queries/get-pets.query";
import {
	buildOwnerPetCountsSummary,
	OWNER_PET_COUNTS_QUERY_PARAMS,
} from "../models/owners-pet-count.model";

/**
 * Computes per-owner pet counts client-side from a single paginated `/api/v1/pets` request (`limit=100`).
 * Can be swapped directly once `GET /api/v1/owners` exposes an aggregated `pet_count` field.
 */
export function useOwnersPetCounts() {
	const petsQuery = useQuery(getPetsQuery(OWNER_PET_COUNTS_QUERY_PARAMS));

	const summary = useMemo(() => {
		if (!petsQuery.data) {
			return {
				countsByOwnerId: new Map<number, number>(),
				isTruncated: false,
			};
		}
		return buildOwnerPetCountsSummary(petsQuery.data);
	}, [petsQuery.data]);

	const getOwnerPetCount = useCallback(
		(ownerId: number): number => summary.countsByOwnerId.get(ownerId) ?? 0,
		[summary.countsByOwnerId],
	);

	return {
		countsByOwnerId: summary.countsByOwnerId,
		isTruncated: summary.isTruncated,
		isPending: petsQuery.isPending,
		isError: petsQuery.isError,
		getOwnerPetCount,
	};
}
