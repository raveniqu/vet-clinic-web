import type { ChangeEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { reconcileSearchInputSync } from "#/client/shared/helpers/search-input-sync.helper";
import { useOwnersDashboardContext } from "../contexts/owners-dashboard.context";
import { useOwnersSearch } from "./use-owners-search";

export function useOwnersSearchInput() {
	const { apiSearch, updateSearch } = useOwnersSearch();
	const { registerSearchInput } = useOwnersDashboardContext();
	const inputRef = useRef<HTMLInputElement | null>(null);
	const currentQuerySearch = apiSearch.search ?? "";
	const [searchInput, setSearchInput] = useState(currentQuerySearch);
	const lastQuerySearchRef = useRef(currentQuerySearch);
	const dispatchedQueueRef = useRef<string[]>([]);

	useEffect(() => {
		registerSearchInput(inputRef.current);
		return () => {
			registerSearchInput(null);
		};
	}, [registerSearchInput]);

	useEffect(() => {
		if (lastQuerySearchRef.current === currentQuerySearch) {
			return;
		}
		lastQuerySearchRef.current = currentQuerySearch;

		const reconciliation = reconcileSearchInputSync(
			dispatchedQueueRef.current,
			currentQuerySearch,
		);
		if (reconciliation.shouldSyncInput) {
			setSearchInput(reconciliation.nextInput);
		}
	}, [currentQuerySearch]);

	useEffect(() => {
		const trimmed = searchInput.trim();
		if (trimmed === currentQuerySearch) {
			return;
		}
		if (dispatchedQueueRef.current.at(-1) === trimmed) {
			return;
		}

		const timer = setTimeout(() => {
			dispatchedQueueRef.current.push(trimmed);
			updateSearch({
				search: trimmed.length > 0 ? trimmed : undefined,
				page: 1,
			});
		}, 300);

		return () => clearTimeout(timer);
	}, [searchInput, currentQuerySearch, updateSearch]);

	const handleSearchChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setSearchInput(event.target.value);
		},
		[],
	);

	const clearSearch = useCallback(() => {
		setSearchInput("");
		if (currentQuerySearch !== "") {
			dispatchedQueueRef.current.push("");
			updateSearch({ search: undefined, page: 1 });
		}
		inputRef.current?.focus();
	}, [currentQuerySearch, updateSearch]);

	return {
		inputRef,
		searchInput,
		hasSearchTerm: searchInput.length > 0,
		handleSearchChange,
		clearSearch,
	};
}
