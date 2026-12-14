import { useCallback } from "react";
import { useDebouncedSearchInput } from "#/client/shared/hooks/use-debounced-search-input";
import { useOwnersDashboardContext } from "../contexts/owners-dashboard.context";
import { useOwnersSearch } from "./use-owners-search";

export function useOwnersSearchInput() {
	const { apiSearch, updateSearch } = useOwnersSearch();
	const { registerSearchInput } = useOwnersDashboardContext();

	const onCommitSearch = useCallback(
		(nextSearch: string | undefined) => {
			updateSearch({ search: nextSearch, page: 1 });
		},
		[updateSearch],
	);

	return useDebouncedSearchInput({
		currentQuerySearch: apiSearch.search ?? "",
		registerSearchInput,
		onCommitSearch,
	});
}
