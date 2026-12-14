import { useCallback, useMemo } from "react";
import { formatRegisteredDate } from "#/client/shared/helpers/formatters";
import {
	getOwnerDisplayName,
	getOwnerInitials,
	OWNER_TYPE_LABEL_MAP,
} from "#/client/shared/helpers/owner-display.helper";
import { selectLatestOwners } from "../models/owners-table.model";
import { useRecentNewOwnersQuery } from "./use-owners";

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
	const query = useRecentNewOwnersQuery(
		RECENT_DAYS_WINDOW,
		RECENT_PREVIEW_LIMIT,
	);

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
