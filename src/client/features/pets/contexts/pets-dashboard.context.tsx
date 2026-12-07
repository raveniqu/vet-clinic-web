import type { ReactNode } from "react";
import { createContext, useCallback, useContext, useMemo, useRef } from "react";
import { usePersistedColumns } from "#/client/shared/hooks/use-persisted-columns";
import type { PetColumnKey } from "../models/pets-table.model";
import {
	DEFAULT_VISIBLE_PET_COLUMNS,
	LOCKED_PET_COLUMNS,
	PET_COLUMNS_STORAGE_KEY,
	PET_TABLE_COLUMNS,
} from "../models/pets-table.model";

interface PetsDashboardContextValue {
	visibleColumns: PetColumnKey[];
	toggleColumn: (column: PetColumnKey) => void;
	resetColumns: () => void;
	registerSearchInput: (element: HTMLInputElement | null) => void;
	focusSearchInput: () => void;
}

const PetsDashboardContext = createContext<PetsDashboardContextValue | null>(
	null,
);

export function PetsDashboardProvider({ children }: { children: ReactNode }) {
	const searchInputRef = useRef<HTMLInputElement | null>(null);
	const { visibleColumns, toggleColumn, resetColumns } =
		usePersistedColumns<PetColumnKey>({
			storageKey: PET_COLUMNS_STORAGE_KEY,
			columns: PET_TABLE_COLUMNS,
			defaultVisibleColumns: DEFAULT_VISIBLE_PET_COLUMNS,
			lockedColumns: LOCKED_PET_COLUMNS,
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

	const value = useMemo<PetsDashboardContextValue>(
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
		<PetsDashboardContext.Provider value={value}>
			{children}
		</PetsDashboardContext.Provider>
	);
}

export function usePetsDashboardContext(): PetsDashboardContextValue {
	const context = useContext(PetsDashboardContext);
	if (!context) {
		throw new Error(
			"usePetsDashboardContext must be used inside <PetsDashboardProvider>",
		);
	}
	return context;
}
