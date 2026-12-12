import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { getPetsInfiniteQuery } from "#/client/caches/pets/queries/get-pets.query";
import { getPetsStatisticsQuery } from "#/client/caches/pets/queries/get-pets-statistics.query";
import {
	formatPetAge,
	formatPhoneNumber,
} from "#/client/shared/helpers/formatters";
import {
	formatPetOwnerDisplayName,
	formatPetStatusShortLabel,
	formatSpeciesDisplayLabel,
	getSpeciesBadgeToneClass,
	resolveSpeciesGroupFromCode,
} from "#/client/shared/helpers/pet-display.helper";
import { DEFAULT_PAGE_SIZE } from "#/shared/schemas/pagination.schema";
import type { PetListItem } from "#/shared/schemas/pets.schema";
import { usePetDeleteContext } from "../contexts/pet-delete.context";
import { usePetFormContext } from "../contexts/pet-form.context";
import { usePetsDashboardContext } from "../contexts/pets-dashboard.context";
import {
	formatPetReproductiveBadgeLabel,
	formatPetWeightLabel,
} from "../models/pets-table.model";
import { usePetClipboard } from "./use-pet-clipboard";
import { usePetsSearch } from "./use-pets-search";

export interface PetMobileCardItem {
	readonly raw: PetListItem;
	readonly petId: number;
	readonly petName: string;
	readonly petCode: string;
	readonly speciesCode: string;
	readonly speciesLabel: string;
	readonly speciesToneClass: string;
	readonly breedLabel: string;
	readonly ageLabel: string;
	readonly weightLabel: string;
	readonly reproductiveLabel: string;
	readonly statusLabel: string;
	readonly canEdit: boolean;
	readonly ownerDisplayName: string;
	readonly ownerPhoneLabel: string;
}

export function usePetsMobile() {
	const { apiSearch, updateSearch } = usePetsSearch();
	const { focusSearchInput } = usePetsDashboardContext();
	const { openCreate, openEdit } = usePetFormContext();
	const { requestDelete } = usePetDeleteContext();
	const { copyPhone, isPhoneCopied } = usePetClipboard();

	const trimmedSearch = apiSearch.search?.trim() ?? "";
	const isSearchIdle =
		trimmedSearch.length === 0 && apiSearch.ownerId === undefined;

	const statsQuery = useQuery({
		...getPetsStatisticsQuery(),
		staleTime: 60_000,
	});

	const isEmptyDataset =
		!statsQuery.isPending &&
		!statsQuery.isError &&
		(statsQuery.data?.totalPets ?? 0) === 0;

	const searchQuery = useInfiniteQuery({
		...getPetsInfiniteQuery({
			search: trimmedSearch || undefined,
			ownerId: apiSearch.ownerId,
			limit: DEFAULT_PAGE_SIZE,
			sort: apiSearch.sort,
		}),
		enabled: !isSearchIdle,
	});

	const cards = useMemo<PetMobileCardItem[]>(() => {
		const pages = searchQuery.data?.pages ?? [];
		const seenIds = new Set<number>();
		const items: PetMobileCardItem[] = [];

		for (const page of pages) {
			for (const pet of page.data) {
				if (seenIds.has(pet.petId)) continue;
				seenIds.add(pet.petId);

				const speciesGroup = resolveSpeciesGroupFromCode(pet.speciesCode);
				items.push({
					raw: pet,
					petId: pet.petId,
					petName: pet.petName,
					petCode: pet.petCode,
					speciesCode: pet.speciesCode,
					speciesLabel: formatSpeciesDisplayLabel(pet.speciesCode),
					speciesToneClass: getSpeciesBadgeToneClass(speciesGroup),
					breedLabel: pet.breedCode ?? "ไม่ระบุ",
					ageLabel: formatPetAge(
						pet.dateOfBirth,
						pet.isEstimatedDateOfBirth,
						"ไม่ทราบอายุ",
					),
					weightLabel: formatPetWeightLabel(pet.latestWeightKg),
					reproductiveLabel: formatPetReproductiveBadgeLabel(
						pet.reproductiveStatus,
					),
					statusLabel: formatPetStatusShortLabel(pet.status),
					canEdit: pet.status !== "DECEASED",
					ownerDisplayName: formatPetOwnerDisplayName(pet.owner),
					ownerPhoneLabel: formatPhoneNumber(pet.owner.phoneNumber),
				});
			}
		}

		return items;
	}, [searchQuery.data?.pages]);

	const totalItems = searchQuery.data?.pages[0]?.totalItems ?? 0;
	const remainingCount = Math.max(0, totalItems - cards.length);

	const clearSearch = useCallback(() => {
		updateSearch({
			search: undefined,
			ownerId: undefined,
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

	const openCreatePet = useCallback(() => {
		openCreate();
	}, [openCreate]);

	const requestDeletePet = useCallback(
		(card: PetMobileCardItem) => {
			requestDelete({
				petId: card.petId,
				petName: card.petName,
				petCode: card.petCode,
			});
		},
		[requestDelete],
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
		loadMore,
		retrySearch,
		clearSearch,
		focusSearchInput,
		openCreatePet,
		openEditPet: openEdit,
		requestDeletePet,
		copyPhone,
		isPhoneCopied,
	};
}
