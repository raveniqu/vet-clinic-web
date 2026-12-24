import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import type { DiagnosticOrderItemDto } from "#/shared/schemas/encounters/encounter-responses.schema";

export interface EncounterDiagnosticOrderItemContextValue {
	readonly order: DiagnosticOrderItemDto;
	readonly isHighlighted: boolean;
}

const EncounterDiagnosticOrderItemContext =
	createContext<EncounterDiagnosticOrderItemContextValue | null>(null);

export interface EncounterDiagnosticOrderItemProviderProps {
	readonly order: DiagnosticOrderItemDto;
	readonly isHighlighted: boolean;
	readonly children: ReactNode;
}

export function EncounterDiagnosticOrderItemProvider({
	order,
	isHighlighted,
	children,
}: EncounterDiagnosticOrderItemProviderProps) {
	const value = useMemo<EncounterDiagnosticOrderItemContextValue>(
		() => ({
			order,
			isHighlighted,
		}),
		[isHighlighted, order],
	);

	return (
		<EncounterDiagnosticOrderItemContext.Provider value={value}>
			{children}
		</EncounterDiagnosticOrderItemContext.Provider>
	);
}

export function useEncounterDiagnosticOrderItemContext(): EncounterDiagnosticOrderItemContextValue {
	const context = useContext(EncounterDiagnosticOrderItemContext);
	if (!context) {
		throw new Error(
			"useEncounterDiagnosticOrderItemContext must be used inside <EncounterDiagnosticOrderItemProvider>",
		);
	}
	return context;
}
