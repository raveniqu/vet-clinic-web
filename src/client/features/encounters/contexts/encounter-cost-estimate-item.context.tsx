import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import type { CostEstimateRecordDto } from "#/shared/schemas/estimates/estimate-responses.schema";

export interface EncounterCostEstimateItemContextValue {
	readonly estimate: CostEstimateRecordDto;
}

const EncounterCostEstimateItemContext =
	createContext<EncounterCostEstimateItemContextValue | null>(null);

export interface EncounterCostEstimateItemProviderProps {
	readonly estimate: CostEstimateRecordDto;
	readonly children: ReactNode;
}

export function EncounterCostEstimateItemProvider({
	estimate,
	children,
}: EncounterCostEstimateItemProviderProps) {
	const value = useMemo<EncounterCostEstimateItemContextValue>(
		() => ({ estimate }),
		[estimate],
	);

	return (
		<EncounterCostEstimateItemContext.Provider value={value}>
			{children}
		</EncounterCostEstimateItemContext.Provider>
	);
}

export function useEncounterCostEstimateItemContext(): EncounterCostEstimateItemContextValue {
	const context = useContext(EncounterCostEstimateItemContext);
	if (!context) {
		throw new Error(
			"useEncounterCostEstimateItemContext must be used inside <EncounterCostEstimateItemProvider>",
		);
	}
	return context;
}
