import type { ChangeEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { reconcileSearchInputSync } from "#/client/shared/helpers/search-input-sync.helper";

export interface UseDebouncedSearchInputOptions {
	readonly currentQuerySearch: string;
	readonly registerSearchInput?: (element: HTMLInputElement | null) => void;
	readonly onCommitSearch: (nextSearch: string | undefined) => void;
	readonly debounceMs?: number;
}

export function useDebouncedSearchInput({
	currentQuerySearch,
	registerSearchInput,
	onCommitSearch,
	debounceMs = 300,
}: UseDebouncedSearchInputOptions) {
	const inputRef = useRef<HTMLInputElement | null>(null);
	const [searchInput, setSearchInput] = useState(currentQuerySearch);
	const lastQuerySearchRef = useRef(currentQuerySearch);
	const dispatchedQueueRef = useRef<string[]>([]);

	useEffect(() => {
		if (!registerSearchInput) return;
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
			onCommitSearch(trimmed.length > 0 ? trimmed : undefined);
		}, debounceMs);

		return () => clearTimeout(timer);
	}, [searchInput, currentQuerySearch, onCommitSearch, debounceMs]);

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
			onCommitSearch(undefined);
		}
		inputRef.current?.focus();
	}, [currentQuerySearch, onCommitSearch]);

	return {
		inputRef,
		searchInput,
		hasSearchTerm: searchInput.length > 0,
		handleSearchChange,
		clearSearch,
	};
}
