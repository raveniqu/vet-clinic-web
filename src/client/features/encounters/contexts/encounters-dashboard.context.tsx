import type { ReactNode } from "react";
import { createContext, useCallback, useContext, useMemo, useRef } from "react";
import { usePersistedColumns } from "#/client/shared/hooks/use-persisted-columns";
import type { EncounterColumnKey } from "../models/encounters-table.model";
import {
	DEFAULT_VISIBLE_ENCOUNTER_COLUMNS,
	ENCOUNTER_COLUMN_OPTIONS,
	ENCOUNTERS_COLUMN_VISIBILITY_STORAGE_KEY,
	LOCKED_ENCOUNTER_COLUMNS,
} from "../models/encounters-table.model";

interface EncountersDashboardContextValue {
	readonly visibleColumns: EncounterColumnKey[];
	readonly toggleColumn: (column: EncounterColumnKey) => void;
	readonly resetColumns: () => void;
	readonly registerSearchInput: (element: HTMLInputElement | null) => void;
	readonly focusSearchInput: () => void;
}

const EncountersDashboardContext =
	createContext<EncountersDashboardContextValue | null>(null);

export function EncountersDashboardProvider({
	children,
}: {
	children: ReactNode;
}) {
	const searchInputRef = useRef<HTMLInputElement | null>(null);
	const { visibleColumns, toggleColumn, resetColumns } =
		usePersistedColumns<EncounterColumnKey>({
			storageKey: ENCOUNTERS_COLUMN_VISIBILITY_STORAGE_KEY,
			columns: ENCOUNTER_COLUMN_OPTIONS,
			defaultVisibleColumns: DEFAULT_VISIBLE_ENCOUNTER_COLUMNS,
			lockedColumns: LOCKED_ENCOUNTER_COLUMNS,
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
		input.focus();
		input.select();
	}, []);

	const value = useMemo<EncountersDashboardContextValue>(
		() => ({
			visibleColumns,
			toggleColumn,
			resetColumns,
			registerSearchInput,
			focusSearchInput,
		}),
		[
			focusSearchInput,
			registerSearchInput,
			resetColumns,
			toggleColumn,
			visibleColumns,
		],
	);

	return (
		<EncountersDashboardContext.Provider value={value}>
			{children}
		</EncountersDashboardContext.Provider>
	);
}

export function useEncountersDashboardContext(): EncountersDashboardContextValue {
	const context = useContext(EncountersDashboardContext);
	if (!context) {
		throw new Error(
			"useEncountersDashboardContext must be used inside EncountersDashboardProvider",
		);
	}
	return context;
}
