import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import type { EncounterMedicalDocumentDto } from "#/shared/schemas/encounters/encounter-responses.schema";

export interface EncounterMedicalDocumentItemContextValue {
	readonly document: EncounterMedicalDocumentDto;
}

const EncounterMedicalDocumentItemContext =
	createContext<EncounterMedicalDocumentItemContextValue | null>(null);

export interface EncounterMedicalDocumentItemProviderProps {
	readonly document: EncounterMedicalDocumentDto;
	readonly children: ReactNode;
}

export function EncounterMedicalDocumentItemProvider({
	document,
	children,
}: EncounterMedicalDocumentItemProviderProps) {
	const value = useMemo<EncounterMedicalDocumentItemContextValue>(
		() => ({ document }),
		[document],
	);

	return (
		<EncounterMedicalDocumentItemContext.Provider value={value}>
			{children}
		</EncounterMedicalDocumentItemContext.Provider>
	);
}

export function useEncounterMedicalDocumentItemContext(): EncounterMedicalDocumentItemContextValue {
	const context = useContext(EncounterMedicalDocumentItemContext);
	if (!context) {
		throw new Error(
			"useEncounterMedicalDocumentItemContext must be used inside <EncounterMedicalDocumentItemProvider>",
		);
	}
	return context;
}
