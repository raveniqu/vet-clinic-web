import type { ReactNode } from "react";
import { createContext, useCallback, useContext, useMemo, useRef } from "react";
import { usePersistedColumns } from "#/client/shared/hooks/use-persisted-columns";
import type { OwnerColumnKey } from "../models/owners-table.model";
import {
	DEFAULT_VISIBLE_OWNER_COLUMNS,
	LOCKED_OWNER_COLUMNS,
	OWNER_COLUMNS_STORAGE_KEY,
	OWNER_TABLE_COLUMNS,
} from "../models/owners-table.model";

interface OwnersDashboardContextValue {
	visibleColumns: OwnerColumnKey[];
	toggleColumn: (column: OwnerColumnKey) => void;
	resetColumns: () => void;
	registerSearchInput: (element: HTMLInputElement | null) => void;
	focusSearchInput: () => void;
}

const OwnersDashboardContext =
	createContext<OwnersDashboardContextValue | null>(null);

export function OwnersDashboardProvider({ children }: { children: ReactNode }) {
	const searchInputRef = useRef<HTMLInputElement | null>(null);
	const { visibleColumns, toggleColumn, resetColumns } =
		usePersistedColumns<OwnerColumnKey>({
			storageKey: OWNER_COLUMNS_STORAGE_KEY,
			columns: OWNER_TABLE_COLUMNS,
			defaultVisibleColumns: DEFAULT_VISIBLE_OWNER_COLUMNS,
			lockedColumns: LOCKED_OWNER_COLUMNS,
		});

	const registerSearchInput = useCallback(
		(element: HTMLInputElement | null) => {
			searchInputRef.current = element;
		},
		[],
	);

	const focusSearchInput = useCallback(() => {
		const input = searchInputRef.current;
		if (!input) return;

		const prefersReducedMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		input.scrollIntoView({
			behavior: prefersReducedMotion ? "auto" : "smooth",
			block: "center",
		});
		input.focus();
	}, []);

	const value = useMemo<OwnersDashboardContextValue>(
		() => ({
			visibleColumns,
			toggleColumn,
			resetColumns,
			registerSearchInput,
			focusSearchInput,
		}),
		[
			visibleColumns,
			toggleColumn,
			resetColumns,
			registerSearchInput,
			focusSearchInput,
		],
	);

	return (
		<OwnersDashboardContext.Provider value={value}>
			{children}
		</OwnersDashboardContext.Provider>
	);
}

export function useOwnersDashboardContext(): OwnersDashboardContextValue {
	const context = useContext(OwnersDashboardContext);
	if (!context) {
		throw new Error(
			"useOwnersDashboardContext must be used inside <OwnersDashboardProvider>",
		);
	}
	return context;
}
