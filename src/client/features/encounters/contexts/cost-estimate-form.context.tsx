import type { Context, ReactNode } from "react";
import { createContext, useContext } from "react";
import { useCostEstimateSheet } from "#/client/features/encounters/hooks/use-cost-estimate-sheet";

export type CostEstimateFormContextValue = ReturnType<
	typeof useCostEstimateSheet
>;

const CostEstimateFormContext: Context<CostEstimateFormContextValue | null> =
	(import.meta.hot?.data.costEstimateFormContext as
		| Context<CostEstimateFormContextValue | null>
		| undefined) ?? createContext<CostEstimateFormContextValue | null>(null);

if (import.meta.hot) {
	import.meta.hot.data.costEstimateFormContext = CostEstimateFormContext;
}

export interface CostEstimateFormProviderProps {
	readonly children: ReactNode;
}

export function CostEstimateFormProvider({
	children,
}: CostEstimateFormProviderProps) {
	const value = useCostEstimateSheet();

	return (
		<CostEstimateFormContext.Provider value={value}>
			<value.form.AppForm>{children}</value.form.AppForm>
		</CostEstimateFormContext.Provider>
	);
}

export function useCostEstimateFormContext(): CostEstimateFormContextValue {
	const context = useContext(CostEstimateFormContext);
	if (!context) {
		throw new Error(
			"useCostEstimateFormContext must be used inside <CostEstimateFormProvider>",
		);
	}
	return context;
}
