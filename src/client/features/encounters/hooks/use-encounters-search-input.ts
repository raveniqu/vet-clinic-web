import { useCallback } from "react";
import { useDebouncedSearchInput } from "#/client/shared/hooks/use-debounced-search-input";
import { useEncountersDashboardContext } from "../contexts/encounters-dashboard.context";
import { useEncountersSearch } from "./use-encounters-search";

export function useEncountersSearchInput() {
	const { apiSearch, updateSearch } = useEncountersSearch();
	const { registerSearchInput } = useEncountersDashboardContext();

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
