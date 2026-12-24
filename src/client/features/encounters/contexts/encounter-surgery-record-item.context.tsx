import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import type { EncounterSurgeryRecordDto } from "#/shared/schemas/encounters/encounter-responses.schema";

export interface EncounterSurgeryRecordItemContextValue {
	readonly surgery: EncounterSurgeryRecordDto;
	readonly isHighlighted: boolean;
}

const EncounterSurgeryRecordItemContext =
	createContext<EncounterSurgeryRecordItemContextValue | null>(null);

export interface EncounterSurgeryRecordItemProviderProps {
	readonly surgery: EncounterSurgeryRecordDto;
	readonly isHighlighted: boolean;
	readonly children: ReactNode;
}

export function EncounterSurgeryRecordItemProvider({
	surgery,
	isHighlighted,
	children,
}: EncounterSurgeryRecordItemProviderProps) {
	const value = useMemo<EncounterSurgeryRecordItemContextValue>(
		() => ({
			surgery,
			isHighlighted,
		}),
		[isHighlighted, surgery],
	);

	return (
		<EncounterSurgeryRecordItemContext.Provider value={value}>
			{children}
		</EncounterSurgeryRecordItemContext.Provider>
	);
}

export function useEncounterSurgeryRecordItemContext(): EncounterSurgeryRecordItemContextValue {
	const context = useContext(EncounterSurgeryRecordItemContext);
	if (!context) {
		throw new Error(
			"useEncounterSurgeryRecordItemContext must be used inside <EncounterSurgeryRecordItemProvider>",
		);
	}
	return context;
}
