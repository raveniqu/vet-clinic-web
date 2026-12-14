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
	formatPetAge,
	formatPhoneNumber,
	formatRegisteredDate,
} from "#/client/shared/helpers/formatters";
import {
	formatPetOwnerDisplayName,
	formatPetStatusShortLabel,
	formatSpeciesDisplayLabel,
} from "#/client/shared/helpers/pet-display.helper";
import type { PetListItem } from "#/shared/schemas/pets/pet-responses.schema";
import { usePetsDashboardContext } from "../contexts/pets-dashboard.context";
import {
	formatPetReproductiveBadgeLabel,
	formatPetWeightLabel,
	getPetColumnVisibilityState,
	PET_COLUMN_LABEL_MAP,
} from "../models/pets-table.model";
import { usePetClipboard } from "./use-pet-clipboard";
import { usePetsList } from "./use-pets-list";
import { usePetsSearch } from "./use-pets-search";

export interface PetTableRowPresentation {
	readonly speciesBreedLabel: string;
	readonly ageLabel: string;
	readonly weightLabel: string;
	readonly reproductiveLabel: string;
	readonly statusLabel: string;
	readonly ownerDisplayName: string;
	readonly ownerPhoneLabel: string;
	readonly createdAtLabel: string;
}

const petColumnHelper = createAppColumnHelper<PetListItem>();

const petTableColumns = petColumnHelper.columns([
	petColumnHelper.accessor("petName", {
		id: "pet",
		header: PET_COLUMN_LABEL_MAP.pet,
		enableSorting: false,
		enableHiding: false,
		meta: {
			headClassName: "min-w-44",
		},
	}),
	petColumnHelper.display({
		id: "speciesBreed",
		header: PET_COLUMN_LABEL_MAP.speciesBreed,
		enableSorting: false,
		meta: {
			headClassName: "min-w-40",
		},
	}),
	petColumnHelper.display({
		id: "age",
		header: PET_COLUMN_LABEL_MAP.age,
		enableSorting: false,
		meta: {
			headClassName: "min-w-28 whitespace-nowrap",
		},
	}),
	petColumnHelper.display({
		id: "weight",
		header: PET_COLUMN_LABEL_MAP.weight,
		enableSorting: false,
		meta: {
			headClassName: "min-w-28 whitespace-nowrap",
		},
	}),
	petColumnHelper.display({
		id: "reproductiveStatus",
		header: PET_COLUMN_LABEL_MAP.reproductiveStatus,
		enableSorting: false,
		meta: {
			headClassName: "min-w-28 whitespace-nowrap",
		},
	}),
	petColumnHelper.display({
		id: "vaccineDue",
		header: PET_COLUMN_LABEL_MAP.vaccineDue,
		enableSorting: false,
		meta: {
			headClassName: "min-w-32 whitespace-nowrap",
		},
	}),
	petColumnHelper.display({
		id: "status",
		header: PET_COLUMN_LABEL_MAP.status,
		enableSorting: false,
		meta: {
			headClassName: "min-w-28 whitespace-nowrap",
		},
	}),
	petColumnHelper.display({
		id: "owner",
		header: PET_COLUMN_LABEL_MAP.owner,
		enableSorting: false,
		meta: {
			headClassName: "min-w-40",
		},
	}),
	petColumnHelper.display({
		id: "ownerPhone",
		header: PET_COLUMN_LABEL_MAP.ownerPhone,
		enableSorting: false,
		meta: {
			headClassName: "min-w-36 whitespace-nowrap",
		},
	}),
	petColumnHelper.accessor("createdAt", {
		id: "createdAt",
		header: PET_COLUMN_LABEL_MAP.createdAt,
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
	petColumnHelper.display({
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

function buildRowPresentation(pet: PetListItem): PetTableRowPresentation {
	const speciesLabel = formatSpeciesDisplayLabel(pet.speciesCode);
	const breedLabel = pet.breedCode ?? "ไม่ระบุ";

	return {
		speciesBreedLabel: `${speciesLabel} (${breedLabel})`,
		ageLabel: formatPetAge(pet.dateOfBirth, pet.isEstimatedDateOfBirth, "—"),
		weightLabel: formatPetWeightLabel(pet.latestWeightKg),
		reproductiveLabel: formatPetReproductiveBadgeLabel(pet.reproductiveStatus),
		statusLabel: formatPetStatusShortLabel(pet.status),
		ownerDisplayName: formatPetOwnerDisplayName(pet.owner),
		ownerPhoneLabel: formatPhoneNumber(pet.owner.phoneNumber),
		createdAtLabel: formatRegisteredDate(pet.createdAt),
	};
}

export function usePetsTable() {
	const { apiSearch, updateSearch } = usePetsSearch();
	const { pets, totalItems, totalPages, isPending, isPlaceholderData } =
		usePetsList();
	const { visibleColumns } = usePetsDashboardContext();
	const { copyPhone, isPhoneCopied } = usePetClipboard();

	const pagination = useMemo<PaginationState>(
		() => ({
			pageIndex: Math.max(0, apiSearch.page - 1),
			pageSize: apiSearch.limit,
		}),
		[apiSearch.page, apiSearch.limit],
	);

	const columnVisibility = useMemo<ColumnVisibilityState>(
		() => getPetColumnVisibilityState(visibleColumns),
		[visibleColumns],
	);

	const sorting = useMemo<SortingState>(
		() => [{ id: "createdAt", desc: apiSearch.sort === "id:desc" }],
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
			const nextSort = createdAtSort?.desc === false ? "id:asc" : "id:desc";

			if (nextSort !== apiSearch.sort) {
				updateSearch({ sort: nextSort, page: 1 });
			}
		},
		[apiSearch.sort, sorting, updateSearch],
	);

	const table = useTable({
		features: dataTableFeatures,
		columns: petTableColumns,
		data: pets,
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
		getRowId: (row) => String(row.petId),
	});

	const rowPresentationById = useMemo(() => {
		const map = new Map<number, PetTableRowPresentation>();
		for (const pet of pets) {
			map.set(pet.petId, buildRowPresentation(pet));
		}
		return map;
	}, [pets]);

	const getRowPresentation = useCallback(
		(pet: PetListItem): PetTableRowPresentation =>
			rowPresentationById.get(pet.petId) ?? buildRowPresentation(pet),
		[rowPresentationById],
	);

	return {
		table,
		isPending,
		isFetchingPlaceholder: isPlaceholderData,
		getRowPresentation,
		copyPhone,
		isPhoneCopied,
	};
}
