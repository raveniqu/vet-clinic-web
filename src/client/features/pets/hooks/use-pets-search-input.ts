import { useCallback } from "react";
import { useDebouncedSearchInput } from "#/client/shared/hooks/use-debounced-search-input";
import { usePetsDashboardContext } from "../contexts/pets-dashboard.context";
import { usePetsSearch } from "./use-pets-search";

export function usePetsSearchInput() {
	const { apiSearch, updateSearch } = usePetsSearch();
	const { registerSearchInput } = usePetsDashboardContext();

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
