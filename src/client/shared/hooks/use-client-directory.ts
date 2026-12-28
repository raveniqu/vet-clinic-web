import {
	keepPreviousData,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getOwnersQuery } from "#/client/caches/owners/queries/get-owners.query";
import { getPetByIdQuery } from "#/client/caches/pets/queries/get-pet-by-id.query";
import { getPetsQuery } from "#/client/caches/pets/queries/get-pets.query";
import { isSyntheticMockPet } from "#/client/shared/helpers/mock-patient-guard.helper";
import { useDebouncedValue } from "#/client/shared/hooks/use-debounced-value";
import type { OwnerListItem } from "#/shared/schemas/owners/owner-responses.schema";
import type {
	PetDetailResponse,
	PetListItem,
} from "#/shared/schemas/pets/pet-responses.schema";

export function useClientDirectory(
	enabled: boolean,
	externalSearchQuery?: string,
) {
	const queryClient = useQueryClient();
	const [internalSearchQuery, setInternalSearchQuery] = useState("");
	const activeSearchQuery = externalSearchQuery ?? internalSearchQuery;
	const debouncedSearch = useDebouncedValue(activeSearchQuery.trim(), 300);
	const normalizedSearch =
		debouncedSearch.length > 0 ? debouncedSearch : undefined;

	useEffect(() => {
		if (!enabled) {
			setInternalSearchQuery("");
		}
	}, [enabled]);

	const ownersQuery = useQuery({
		...getOwnersQuery({
			page: 1,
			limit: 100,
			sort: "created_at:desc",
			search: normalizedSearch,
		}),
		enabled,
		placeholderData: keepPreviousData,
	});

	const petsQuery = useQuery({
		...getPetsQuery({
			page: 1,
			limit: 100,
			sort: "id:desc",
			search: normalizedSearch,
		}),
		enabled,
		placeholderData: keepPreviousData,
	});

	const owners = useMemo<readonly OwnerListItem[]>(
		() => ownersQuery.data?.data ?? [],
		[ownersQuery.data?.data],
	);

	const pets = useMemo<readonly PetListItem[]>(
		() => petsQuery.data?.data ?? [],
		[petsQuery.data?.data],
	);

	const ownersById = useMemo(() => {
		const map = new Map<number, OwnerListItem>();
		for (const owner of owners) {
			map.set(owner.ownerId, owner);
		}
		return map;
	}, [owners]);

	const petsById = useMemo(() => {
		const map = new Map<number, PetListItem>();
		for (const pet of pets) {
			map.set(pet.petId, pet);
		}
		return map;
	}, [pets]);

	const fetchPetDetailOrNull = useCallback(
		async (petId: number): Promise<PetDetailResponse | null> => {
			if (petId <= 0 || isSyntheticMockPet({ petId })) {
				return null;
			}
			try {
				return await queryClient.fetchQuery(getPetByIdQuery(petId));
			} catch {
				return null;
			}
		},
		[queryClient],
	);

	const refetchDirectory = useCallback(async () => {
		await Promise.all([ownersQuery.refetch(), petsQuery.refetch()]);
	}, [ownersQuery, petsQuery]);

	return {
		owners,
		pets,
		ownersById,
		petsById,
		searchQuery: activeSearchQuery,
		setSearchQuery: setInternalSearchQuery,
		isLoading: ownersQuery.isPending || petsQuery.isPending,
		isFetching: ownersQuery.isFetching || petsQuery.isFetching,
		isError: ownersQuery.isError || petsQuery.isError,
		fetchPetDetailOrNull,
		refetchDirectory,
	};
}
