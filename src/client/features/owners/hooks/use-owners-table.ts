import type {
	ColumnVisibilityState,
	OnChangeFn,
	PaginationState,
	SortingState,
} from "@tanstack/react-table";
import { functionalUpdate, useTable } from "@tanstack/react-table";
import { useCallback, useMemo } from "react";
import {
	createAppColumnHelper,
	dataTableFeatures,
} from "#/client/shared/components/app-data-table";
import {
	formatPhoneNumber,
	formatRegisteredDate,
	formatTaxId,
} from "#/client/shared/helpers/formatters";
import {
	formatAcquisitionChannelLabel,
	formatAddressArea,
	formatFullAddress,
	getOwnerDisplayName,
	getOwnerInitials,
	hasNonEmptyText,
	isIncompleteEmergencyOwner,
} from "#/client/shared/helpers/owner-display.helper";
import type { OwnerListItem } from "#/shared/schemas/owners/owner-responses.schema";
import { useOwnersDashboardContext } from "../contexts/owners-dashboard.context";
import {
	getOwnerColumnVisibilityState,
	getOwnerTaxIdCopyHint,
	OWNER_COLUMN_LABEL_MAP,
} from "../models/owners-table.model";
import { useOwnerClipboard } from "./use-owner-clipboard";
import { useOwnersList } from "./use-owners-list";
import { useOwnersSearch } from "./use-owners-search";

export interface OwnerTableRowPresentation {
	readonly displayName: string;
	readonly initials: string;
	readonly isJuristic: boolean;
	readonly isEmergencyIncomplete: boolean;
	readonly formattedPhone: string;
	readonly formattedTaxId: string;
	readonly canCopyFullTaxId: boolean;
	readonly hasAdditionalContact: boolean;
	readonly addressAreaLabel: string;
	readonly fullAddressLabel: string;
	readonly acquisitionChannelLabel: string;
	readonly createdAtLabel: string;
}

const ownerColumnHelper = createAppColumnHelper<OwnerListItem>();

const ownerTableColumns = ownerColumnHelper.columns([
	ownerColumnHelper.accessor((row) => getOwnerDisplayName(row), {
		id: "owner",
		header: OWNER_COLUMN_LABEL_MAP.owner,
		enableSorting: false,
		enableHiding: false,
		meta: {
			headClassName: "min-w-44",
		},
	}),
	ownerColumnHelper.display({
		id: "contact",
		header: OWNER_COLUMN_LABEL_MAP.contact,
		enableSorting: false,
		meta: {
			headClassName: "min-w-36",
		},
	}),
	ownerColumnHelper.display({
		id: "pets",
		header: OWNER_COLUMN_LABEL_MAP.pets,
		enableSorting: false,
	}),
	ownerColumnHelper.accessor("createdAt", {
		id: "createdAt",
		header: OWNER_COLUMN_LABEL_MAP.createdAt,
		enableSorting: true,
		sortDescFirst: true,
		meta: {
			headClassName: "min-w-28 whitespace-nowrap",
			sortLabels: {
				desc: "ล่าสุดก่อน — คลิกเพื่อเรียงเก่าสุดก่อน",
				asc: "เก่าสุดก่อน — คลิกเพื่อเรียงล่าสุดก่อน",
				unsorted: "คลิกเพื่อเรียงตามวันที่ลงทะเบียน",
			},
		},
	}),
	ownerColumnHelper.accessor("taxId", {
		id: "taxId",
		header: OWNER_COLUMN_LABEL_MAP.taxId,
		enableSorting: false,
		meta: {
			headClassName: "min-w-40",
		},
	}),
	ownerColumnHelper.display({
		id: "additionalContacts",
		header: OWNER_COLUMN_LABEL_MAP.additionalContacts,
		enableSorting: false,
		meta: {
			headClassName: "min-w-40",
		},
	}),
	ownerColumnHelper.display({
		id: "address",
		header: OWNER_COLUMN_LABEL_MAP.address,
		enableSorting: false,
		meta: {
			headClassName: "min-w-40",
		},
	}),
	ownerColumnHelper.accessor("acquisitionChannel", {
		id: "acquisitionChannel",
		header: OWNER_COLUMN_LABEL_MAP.acquisitionChannel,
		enableSorting: false,
		meta: {
			headClassName: "min-w-36",
		},
	}),
	ownerColumnHelper.display({
		id: "pdpaConsent",
		header: OWNER_COLUMN_LABEL_MAP.pdpaConsent,
		enableSorting: false,
		meta: {
			headClassName: "min-w-32",
		},
	}),
	ownerColumnHelper.display({
		id: "actions",
		header: "การดำเนินการ",
		enableSorting: false,
		enableHiding: false,
		meta: {
			headerSrOnly: true,
			headClassName: "w-14 text-right",
			cellClassName: "text-right align-middle",
		},
	}),
]);

export function useOwnersTable() {
	const { apiSearch, updateSearch } = useOwnersSearch();
	const { owners, totalItems, totalPages, isPending, isPlaceholderData } =
		useOwnersList();
	const { visibleColumns } = useOwnersDashboardContext();
	const { copyPhone, isPhoneCopied, copyTaxId, isTaxIdCopied } =
		useOwnerClipboard();

	const pagination = useMemo<PaginationState>(
		() => ({
			pageIndex: Math.max(0, apiSearch.page - 1),
			pageSize: apiSearch.limit,
		}),
		[apiSearch.page, apiSearch.limit],
	);

	const columnVisibility = useMemo<ColumnVisibilityState>(
		() => getOwnerColumnVisibilityState(visibleColumns),
		[visibleColumns],
	);

	const sorting = useMemo<SortingState>(
		() => [{ id: "createdAt", desc: apiSearch.sort === "created_at:desc" }],
		[apiSearch.sort],
	);

	const onPaginationChange: OnChangeFn<PaginationState> = useCallback(
		(updater) => {
			const next = functionalUpdate(updater, pagination);
			const isPageSizeChanged = next.pageSize !== pagination.pageSize;

			updateSearch({
				page: isPageSizeChanged ? 1 : next.pageIndex + 1,
				limit: next.pageSize,
			});
		},
		[pagination, updateSearch],
	);

	const onSortingChange: OnChangeFn<SortingState> = useCallback(
		(updater) => {
			const next = functionalUpdate(updater, sorting);
			const createdAtSort = next.find((item) => item.id === "createdAt");
			const nextSort =
				createdAtSort?.desc === false ? "created_at:asc" : "created_at:desc";

			if (nextSort !== apiSearch.sort) {
				updateSearch({ sort: nextSort, page: 1 });
			}
		},
		[apiSearch.sort, sorting, updateSearch],
	);

	const table = useTable({
		features: dataTableFeatures,
		columns: ownerTableColumns,
		data: owners,
		manualPagination: true,
		manualSorting: true,
		enableSortingRemoval: false,
		enableMultiSort: false,
		rowCount: totalItems,
		pageCount: Math.max(1, totalPages),
		autoResetPageIndex: false,
		state: {
			pagination,
			columnVisibility,
			sorting,
		},
		onPaginationChange,
		onSortingChange,
		getRowId: (row) => String(row.ownerId),
	});

	const rowPresentationById = useMemo(() => {
		const map = new Map<number, OwnerTableRowPresentation>();
		for (const owner of owners) {
			map.set(owner.ownerId, {
				displayName: getOwnerDisplayName(owner),
				initials: getOwnerInitials(owner),
				isJuristic: owner.ownerType === "JURISTIC",
				isEmergencyIncomplete: isIncompleteEmergencyOwner(owner),
				formattedPhone: formatPhoneNumber(owner.phoneNumber),
				formattedTaxId: owner.taxId ? formatTaxId(owner.taxId) : "ยังไม่ระบุ",
				canCopyFullTaxId: getOwnerTaxIdCopyHint(owner),
				hasAdditionalContact:
					hasNonEmptyText(owner.lineId) || hasNonEmptyText(owner.email),
				addressAreaLabel: formatAddressArea(owner.defaultAddress),
				fullAddressLabel: formatFullAddress(owner.defaultAddress),
				acquisitionChannelLabel: formatAcquisitionChannelLabel(
					owner.acquisitionChannel,
				),
				createdAtLabel: formatRegisteredDate(owner.createdAt),
			});
		}
		return map;
	}, [owners]);

	const getRowPresentation = useCallback(
		(owner: OwnerListItem): OwnerTableRowPresentation =>
			rowPresentationById.get(owner.ownerId) ?? {
				displayName: getOwnerDisplayName(owner),
				initials: getOwnerInitials(owner),
				isJuristic: owner.ownerType === "JURISTIC",
				isEmergencyIncomplete: isIncompleteEmergencyOwner(owner),
				formattedPhone: formatPhoneNumber(owner.phoneNumber),
				formattedTaxId: owner.taxId ? formatTaxId(owner.taxId) : "ยังไม่ระบุ",
				canCopyFullTaxId: getOwnerTaxIdCopyHint(owner),
				hasAdditionalContact:
					hasNonEmptyText(owner.lineId) || hasNonEmptyText(owner.email),
				addressAreaLabel: formatAddressArea(owner.defaultAddress),
				fullAddressLabel: formatFullAddress(owner.defaultAddress),
				acquisitionChannelLabel: formatAcquisitionChannelLabel(
					owner.acquisitionChannel,
				),
				createdAtLabel: formatRegisteredDate(owner.createdAt),
			},
		[rowPresentationById],
	);

	return {
		table,
		isPending,
		isFetchingPlaceholder: isPlaceholderData,
		getRowPresentation,
		copyPhone,
		isPhoneCopied,
		copyTaxId,
		isTaxIdCopied,
	};
}
