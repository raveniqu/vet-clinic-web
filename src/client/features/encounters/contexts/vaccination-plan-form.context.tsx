import type { Context, ReactNode } from "react";
import { createContext, useContext } from "react";
import { useVaccinationPlanSheet } from "#/client/features/encounters/hooks/use-vaccination-plan-sheet";

export type VaccinationPlanFormContextValue = ReturnType<
	typeof useVaccinationPlanSheet
>;

const VaccinationPlanFormContext: Context<VaccinationPlanFormContextValue | null> =
	(import.meta.hot?.data.vaccinationPlanFormContext as
		| Context<VaccinationPlanFormContextValue | null>
		| undefined) ?? createContext<VaccinationPlanFormContextValue | null>(null);

if (import.meta.hot) {
	import.meta.hot.data.vaccinationPlanFormContext = VaccinationPlanFormContext;
}

export interface VaccinationPlanFormProviderProps {
	readonly children: ReactNode;
}

export function VaccinationPlanFormProvider({
	children,
}: VaccinationPlanFormProviderProps) {
	const value = useVaccinationPlanSheet();

	return (
		<VaccinationPlanFormContext.Provider value={value}>
			<value.form.AppForm>{children}</value.form.AppForm>
		</VaccinationPlanFormContext.Provider>
	);
}

export function useVaccinationPlanFormContext(): VaccinationPlanFormContextValue {
	const context = useContext(VaccinationPlanFormContext);
	if (!context) {
		throw new Error(
			"useVaccinationPlanFormContext must be used inside <VaccinationPlanFormProvider>",
		);
	}
	return context;
}
