import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { getOwnersQuery } from "#/client/caches/owners/queries/get-owners.query";
import { formatRegisteredDate } from "#/client/shared/helpers/formatters";
import {
	getOwnerDisplayName,
	getOwnerInitials,
	OWNER_TYPE_LABEL_MAP,
} from "#/client/shared/helpers/owner-display.helper";
import { getPastDaysBangkokStartIsoDateTime } from "#/shared/schemas/owners.schema";
import { selectLatestOwners } from "../models/owners-table.model";

const RECENT_DAYS_WINDOW = 6;
const RECENT_PREVIEW_LIMIT = 3;

export interface NewCustomerPreviewItem {
	readonly ownerId: number;
	readonly ownerCode: string;
	readonly displayName: string;
	readonly initials: string;
	readonly isJuristic: boolean;
	readonly ownerTypeLabel: string;
	readonly registeredDateLabel: string;
}

export function useOwnersNewCustomers() {
	const createdFrom = useMemo(
		() => getPastDaysBangkokStartIsoDateTime(RECENT_DAYS_WINDOW),
		[],
	);

	const query = useQuery({
		...getOwnersQuery({
			page: 1,
			limit: RECENT_PREVIEW_LIMIT,
			createdFrom,
			sort: "created_at:desc",
		}),
		staleTime: 60_000,
	});

	const newOwnersCount = query.data?.totalItems ?? null;

	const recentNewOwners = useMemo<readonly NewCustomerPreviewItem[]>(() => {
		const items = query.data?.data ?? [];
		return selectLatestOwners(items, RECENT_PREVIEW_LIMIT).map((owner) => ({
			ownerId: owner.ownerId,
			ownerCode: owner.ownerCode,
			displayName: getOwnerDisplayName(owner),
			initials: getOwnerInitials(owner),
			isJuristic: owner.ownerType === "JURISTIC",
			ownerTypeLabel: OWNER_TYPE_LABEL_MAP[owner.ownerType],
			registeredDateLabel: formatRegisteredDate(owner.createdAt),
		}));
	}, [query.data?.data]);

	const remainingCount =
		newOwnersCount !== null
			? Math.max(0, newOwnersCount - recentNewOwners.length)
			: 0;

	const { refetch } = query;
	const handleRetry = useCallback(() => {
		void refetch();
	}, [refetch]);

	return {
		newOwnersCount,
		recentNewOwners,
		remainingCount,
		isPending: query.isPending,
		isError: query.isError,
		handleRetry,
	};
}
