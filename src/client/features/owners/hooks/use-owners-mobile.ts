import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import {
	getOwnersInfiniteQuery,
	getOwnersQuery,
} from "#/client/caches/owners/queries/get-owners.query";
import { usePetFormContext } from "#/client/features/pets/contexts/pet-form.context";
import {
	mapOwnerListItemToSnapshot,
	mapOwnerListItemToSummary,
} from "#/client/features/pets/models/pet-form.model";
import {
	formatPhoneNumber,
	formatTaxId,
} from "#/client/shared/helpers/formatters";
import {
	formatAcquisitionChannelLabel,
	formatFullAddress,
	getOwnerDisplayName,
	getOwnerInitials,
	isIncompleteEmergencyOwner,
} from "#/client/shared/helpers/owner-display.helper";
import type { OwnerListItem } from "#/shared/schemas/owners.schema";
import { DEFAULT_PAGE_SIZE } from "#/shared/schemas/pagination.schema";
import { useOwnerDeleteContext } from "../contexts/owner-delete.context";
import { useOwnerFormContext } from "../contexts/owner-form.context";
import { useOwnersDashboardContext } from "../contexts/owners-dashboard.context";
import { useOwnerClipboard } from "./use-owner-clipboard";
import { useOwnersPetCounts } from "./use-owners-pet-counts";
import { useOwnersSearch } from "./use-owners-search";

export interface OwnerMobileCardItem {
	readonly raw: OwnerListItem;
	readonly ownerId: number;
	readonly ownerCode: string;
	readonly displayName: string;
	readonly initials: string;
	readonly isJuristic: boolean;
	readonly isEmergencyIncomplete: boolean;
	readonly formattedTaxId: string;
	readonly formattedPhone: string;
	readonly acquisitionChannelLabel: string;
	readonly fullAddressLabel: string;
	readonly petCount: number;
}

export function useOwnersMobile() {
	const { apiSearch, updateSearch } = useOwnersSearch();
	const { focusSearchInput } = useOwnersDashboardContext();
	const { openCreate, openEdit } = useOwnerFormContext();
	const { openCreate: openCreatePet } = usePetFormContext();
	const { requestDelete } = useOwnerDeleteContext();
	const { copyPhone, isPhoneCopied } = useOwnerClipboard();
	const {
		isPending: isPetCountsPending,
		isError: isPetCountsError,
		isTruncated: isPetCountsTruncated,
		getOwnerPetCount,
	} = useOwnersPetCounts();

	const trimmedSearch = apiSearch.search?.trim() ?? "";
	const isSearchIdle = trimmedSearch.length === 0;

	const individualSummaryQuery = useQuery({
		...getOwnersQuery({
			page: 1,
			limit: 1,
			ownerType: "INDIVIDUAL",
			sort: "created_at:desc",
		}),
		staleTime: 60_000,
	});

	const juristicSummaryQuery = useQuery({
		...getOwnersQuery({
			page: 1,
			limit: 1,
			ownerType: "JURISTIC",
			sort: "created_at:desc",
		}),
		staleTime: 60_000,
	});

	const isEmptyDataset =
		!individualSummaryQuery.isPending &&
		!juristicSummaryQuery.isPending &&
		!individualSummaryQuery.isError &&
		!juristicSummaryQuery.isError &&
		(individualSummaryQuery.data?.totalItems ?? 0) === 0 &&
		(juristicSummaryQuery.data?.totalItems ?? 0) === 0;

	const searchQuery = useInfiniteQuery({
		...getOwnersInfiniteQuery({
			search: trimmedSearch || undefined,
			limit: DEFAULT_PAGE_SIZE,
			sort: apiSearch.sort,
		}),
		enabled: !isSearchIdle,
	});

	const cards = useMemo<OwnerMobileCardItem[]>(() => {
		const pages = searchQuery.data?.pages ?? [];
		const seenIds = new Set<number>();
		const items: OwnerMobileCardItem[] = [];

		for (const page of pages) {
			for (const owner of page.data) {
				if (seenIds.has(owner.ownerId)) continue;
				seenIds.add(owner.ownerId);

				items.push({
					raw: owner,
					ownerId: owner.ownerId,
					ownerCode: owner.ownerCode,
					displayName: getOwnerDisplayName(owner),
					initials: getOwnerInitials(owner),
					isJuristic: owner.ownerType === "JURISTIC",
					isEmergencyIncomplete: isIncompleteEmergencyOwner(owner),
					formattedTaxId: owner.taxId ? formatTaxId(owner.taxId) : "ยังไม่ระบุ",
					formattedPhone: formatPhoneNumber(owner.phoneNumber),
					acquisitionChannelLabel: formatAcquisitionChannelLabel(
						owner.acquisitionChannel,
					),
					fullAddressLabel: formatFullAddress(owner.defaultAddress),
					petCount: getOwnerPetCount(owner.ownerId),
				});
			}
		}

		return items;
	}, [getOwnerPetCount, searchQuery.data?.pages]);

	const totalItems = searchQuery.data?.pages[0]?.totalItems ?? 0;
	const remainingCount = Math.max(0, totalItems - cards.length);

	const clearSearch = useCallback(() => {
		updateSearch({
			search: undefined,
			page: 1,
		});
		focusSearchInput();
	}, [focusSearchInput, updateSearch]);

	const loadMore = useCallback(() => {
		if (searchQuery.hasNextPage && !searchQuery.isFetchingNextPage) {
			void searchQuery.fetchNextPage();
		}
	}, [searchQuery]);

	const retrySearch = useCallback(() => {
		void searchQuery.refetch();
	}, [searchQuery]);

	const requestDeleteOwner = useCallback(
		(card: OwnerMobileCardItem) => {
			requestDelete({
				ownerId: card.ownerId,
				displayName: card.displayName,
				ownerCode: card.ownerCode,
			});
		},
		[requestDelete],
	);

	const openAddPetForOwner = useCallback(
		(card: OwnerMobileCardItem) => {
			openCreatePet({
				initialOwnerSummary: mapOwnerListItemToSummary(card.raw),
				initialOwnerDetail: mapOwnerListItemToSnapshot(card.raw),
				lockOwner: true,
			});
		},
		[openCreatePet],
	);

	return {
		cards,
		totalItems,
		remainingCount,
		isSearchIdle,
		isEmptyDataset,
		isPending: !isSearchIdle && searchQuery.isPending,
		isError: !isSearchIdle && searchQuery.isError,
		isFetching: !isSearchIdle && searchQuery.isFetching,
		hasNextPage: Boolean(searchQuery.hasNextPage),
		isFetchingNextPage: searchQuery.isFetchingNextPage,
		isPetCountsPending,
		isPetCountsError,
		isPetCountsTruncated,
		loadMore,
		retrySearch,
		clearSearch,
		focusSearchInput,
		openCreateOwner: openCreate,
		copyPhone,
		isPhoneCopied,
		openEditOwner: openEdit,
		openAddPetForOwner,
		requestDeleteOwner,
	};
}
