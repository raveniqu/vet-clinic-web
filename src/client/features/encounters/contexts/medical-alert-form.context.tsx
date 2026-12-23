import type { Context, ReactNode } from "react";
import { createContext, useContext } from "react";
import { useMedicalAlertSheet } from "#/client/features/encounters/hooks/use-medical-alert-sheet";

export type MedicalAlertFormContextValue = ReturnType<
	typeof useMedicalAlertSheet
>;

const MedicalAlertFormContext: Context<MedicalAlertFormContextValue | null> =
	(import.meta.hot?.data.medicalAlertFormContext as
		| Context<MedicalAlertFormContextValue | null>
		| undefined) ?? createContext<MedicalAlertFormContextValue | null>(null);

if (import.meta.hot) {
	import.meta.hot.data.medicalAlertFormContext = MedicalAlertFormContext;
}

export interface MedicalAlertFormProviderProps {
	readonly children: ReactNode;
}

export function MedicalAlertFormProvider({
	children,
}: MedicalAlertFormProviderProps) {
	const value = useMedicalAlertSheet();

	return (
		<MedicalAlertFormContext.Provider value={value}>
			<value.form.AppForm>{children}</value.form.AppForm>
		</MedicalAlertFormContext.Provider>
	);
}

export function useMedicalAlertFormContext(): MedicalAlertFormContextValue {
	const context = useContext(MedicalAlertFormContext);
	if (!context) {
		throw new Error(
			"useMedicalAlertFormContext must be used inside <MedicalAlertFormProvider>",
		);
	}
	return context;
}
