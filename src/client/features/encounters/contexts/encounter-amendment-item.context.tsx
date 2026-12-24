import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import type { EncounterClinicalAmendmentItemDto } from "#/shared/schemas/encounters/encounter-responses.schema";

export interface EncounterAmendmentItemContextValue {
	readonly amendment: EncounterClinicalAmendmentItemDto;
}

const EncounterAmendmentItemContext =
	createContext<EncounterAmendmentItemContextValue | null>(null);

export interface EncounterAmendmentItemProviderProps {
	readonly amendment: EncounterClinicalAmendmentItemDto;
	readonly children: ReactNode;
}

export function EncounterAmendmentItemProvider({
	amendment,
	children,
}: EncounterAmendmentItemProviderProps) {
	const value = useMemo<EncounterAmendmentItemContextValue>(
		() => ({ amendment }),
		[amendment],
	);

	return (
		<EncounterAmendmentItemContext.Provider value={value}>
			{children}
		</EncounterAmendmentItemContext.Provider>
	);
}

export function useEncounterAmendmentItemContext(): EncounterAmendmentItemContextValue {
	const context = useContext(EncounterAmendmentItemContext);
	if (!context) {
		throw new Error(
			"useEncounterAmendmentItemContext must be used inside <EncounterAmendmentItemProvider>",
		);
	}
	return context;
}
