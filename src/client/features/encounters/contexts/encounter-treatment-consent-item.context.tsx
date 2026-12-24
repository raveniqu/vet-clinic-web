import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import type { EncounterTreatmentConsentDto } from "#/shared/schemas/encounters/encounter-responses.schema";

export interface EncounterTreatmentConsentItemContextValue {
	readonly consent: EncounterTreatmentConsentDto;
}

const EncounterTreatmentConsentItemContext =
	createContext<EncounterTreatmentConsentItemContextValue | null>(null);

export interface EncounterTreatmentConsentItemProviderProps {
	readonly consent: EncounterTreatmentConsentDto;
	readonly children: ReactNode;
}

export function EncounterTreatmentConsentItemProvider({
	consent,
	children,
}: EncounterTreatmentConsentItemProviderProps) {
	const value = useMemo<EncounterTreatmentConsentItemContextValue>(
		() => ({ consent }),
		[consent],
	);

	return (
		<EncounterTreatmentConsentItemContext.Provider value={value}>
			{children}
		</EncounterTreatmentConsentItemContext.Provider>
	);
}

export function useEncounterTreatmentConsentItemContext(): EncounterTreatmentConsentItemContextValue {
	const context = useContext(EncounterTreatmentConsentItemContext);
	if (!context) {
		throw new Error(
			"useEncounterTreatmentConsentItemContext must be used inside <EncounterTreatmentConsentItemProvider>",
		);
	}
	return context;
}
