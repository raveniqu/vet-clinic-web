import type { Context, ReactNode } from "react";
import { createContext, useContext } from "react";
import { useVaccinationRecordSheet } from "#/client/features/encounters/hooks/use-vaccination-record-sheet";

export type VaccinationRecordFormContextValue = ReturnType<
	typeof useVaccinationRecordSheet
>;

const VaccinationRecordFormContext: Context<VaccinationRecordFormContextValue | null> =
	(import.meta.hot?.data.vaccinationRecordFormContext as
		| Context<VaccinationRecordFormContextValue | null>
		| undefined) ??
	createContext<VaccinationRecordFormContextValue | null>(null);

if (import.meta.hot) {
	import.meta.hot.data.vaccinationRecordFormContext =
		VaccinationRecordFormContext;
}

export interface VaccinationRecordFormProviderProps {
	readonly children: ReactNode;
}

export function VaccinationRecordFormProvider({
	children,
}: VaccinationRecordFormProviderProps) {
	const value = useVaccinationRecordSheet();

	return (
		<VaccinationRecordFormContext.Provider value={value}>
			<value.form.AppForm>{children}</value.form.AppForm>
		</VaccinationRecordFormContext.Provider>
	);
}

export function useVaccinationRecordFormContext(): VaccinationRecordFormContextValue {
	const context = useContext(VaccinationRecordFormContext);
	if (!context) {
		throw new Error(
			"useVaccinationRecordFormContext must be used inside <VaccinationRecordFormProvider>",
		);
	}
	return context;
}
