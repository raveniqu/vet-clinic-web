import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getOwnersQuery } from "#/client/caches/owners/queries/get-owners.query";
import { getPastDaysBangkokStartIsoDateTime } from "#/shared/helpers/bangkok-date.helper";
import type { OwnersSearchParams } from "#/shared/schemas/owners/owner-inputs.schema";

const SUMMARY_QUERY_STALE_TIME_MS = 60_000;

export function useOwnersListQuery(params: OwnersSearchParams) {
	return useQuery(getOwnersQuery(params));
}

/**
 * Shared summary queries across desktop stats card and mobile empty-state detection.
 * Identical queryKeys let TanStack Query deduplicate network requests automatically.
 */
export function useOwnersSummaryStats() {
	const individualQuery = useQuery({
		...getOwnersQuery({
			page: 1,
			limit: 1,
			ownerType: "INDIVIDUAL",
			sort: "created_at:desc",
		}),
		staleTime: SUMMARY_QUERY_STALE_TIME_MS,
	});

	const juristicQuery = useQuery({
		...getOwnersQuery({
			page: 1,
			limit: 1,
			ownerType: "JURISTIC",
			sort: "created_at:desc",
		}),
		staleTime: SUMMARY_QUERY_STALE_TIME_MS,
	});

	const isPending = individualQuery.isPending || juristicQuery.isPending;
	const isError = individualQuery.isError || juristicQuery.isError;
	const individualCount = individualQuery.data?.totalItems ?? null;
	const juristicCount = juristicQuery.data?.totalItems ?? null;
	const totalOwnersCount =
		individualCount !== null && juristicCount !== null
			? individualCount + juristicCount
			: null;
	const isEmptyDataset =
		!isPending && !isError && individualCount === 0 && juristicCount === 0;

	return {
		individualQuery,
		juristicQuery,
		individualCount,
		juristicCount,
		totalOwnersCount,
		isPending,
		isError,
		isEmptyDataset,
	};
}

export function useRecentNewOwnersQuery(daysWindow: number, limit: number) {
	const createdFrom = useMemo(
		() => getPastDaysBangkokStartIsoDateTime(daysWindow),
		[daysWindow],
	);

	return useQuery({
		...getOwnersQuery({
			page: 1,
			limit,
			createdFrom,
			sort: "created_at:desc",
		}),
		staleTime: SUMMARY_QUERY_STALE_TIME_MS,
	});
}
