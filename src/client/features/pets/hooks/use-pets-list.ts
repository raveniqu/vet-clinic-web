import { useMemo } from "react";
import { usePetsListQuery } from "./use-pets";
import { usePetsSearch } from "./use-pets-search";

export function usePetsList() {
	const { apiSearch } = usePetsSearch();

	const query = usePetsListQuery(apiSearch, { keepPrevious: true });

	const pets = query.data?.data ?? [];
	const totalItems = query.data?.totalItems ?? 0;
	const totalPages = query.data?.totalPages ?? 0;
	const hasNext = query.data?.hasNext ?? false;
	const hasPrev = query.data?.hasPrev ?? false;

	const activeFilterCount = useMemo(() => {
		let count = 0;
		if (apiSearch.search && apiSearch.search.trim().length > 0) count += 1;
		if (apiSearch.ownerId) count += 1;
		return count;
	}, [apiSearch.search, apiSearch.ownerId]);

	const hasActiveFilter = activeFilterCount > 0;

	return {
		pets,
		totalItems,
		totalPages,
		hasNext,
		hasPrev,
		isPending: query.isPending,
		isPlaceholderData: query.isPlaceholderData,
		isError: query.isError,
		refetch: query.refetch,
		activeFilterCount,
		hasActiveFilter,
		isEmptyDataset: !query.isPending && totalItems === 0 && !hasActiveFilter,
	};
}
