import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import type { EncounterListItemDto } from "#/shared/schemas/encounters/encounter-responses.schema";

interface EncounterRowContextValue {
	readonly encounter: EncounterListItemDto;
}

const EncounterRowContext = createContext<EncounterRowContextValue | null>(
	null,
);

export interface EncounterRowProviderProps {
	readonly encounter: EncounterListItemDto;
	readonly children: ReactNode;
}

export function EncounterRowProvider({
	encounter,
	children,
}: EncounterRowProviderProps) {
	const value = useMemo<EncounterRowContextValue>(
		() => ({ encounter }),
		[encounter],
	);

	return (
		<EncounterRowContext.Provider value={value}>
			{children}
		</EncounterRowContext.Provider>
	);
}

export function useEncounterRowContext(): EncounterRowContextValue {
	const context = useContext(EncounterRowContext);
	if (!context) {
		throw new Error(
			"useEncounterRowContext must be used inside EncounterRowProvider",
		);
	}
	return context;
}
