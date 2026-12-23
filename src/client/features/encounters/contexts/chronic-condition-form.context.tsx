import type { Context, ReactNode } from "react";
import { createContext, useContext } from "react";
import { useChronicConditionSheet } from "#/client/features/encounters/hooks/use-chronic-condition-sheet";

export type ChronicConditionFormContextValue = ReturnType<
	typeof useChronicConditionSheet
>;

const ChronicConditionFormContext: Context<ChronicConditionFormContextValue | null> =
	(import.meta.hot?.data.chronicConditionFormContext as
		| Context<ChronicConditionFormContextValue | null>
		| undefined) ??
	createContext<ChronicConditionFormContextValue | null>(null);

if (import.meta.hot) {
	import.meta.hot.data.chronicConditionFormContext =
		ChronicConditionFormContext;
}

export interface ChronicConditionFormProviderProps {
	readonly children: ReactNode;
}

export function ChronicConditionFormProvider({
	children,
}: ChronicConditionFormProviderProps) {
	const value = useChronicConditionSheet();

	return (
		<ChronicConditionFormContext.Provider value={value}>
			<value.form.AppForm>{children}</value.form.AppForm>
		</ChronicConditionFormContext.Provider>
	);
}

export function useChronicConditionFormContext(): ChronicConditionFormContextValue {
	const context = useContext(ChronicConditionFormContext);
	if (!context) {
		throw new Error(
			"useChronicConditionFormContext must be used inside <ChronicConditionFormProvider>",
		);
	}
	return context;
}
