import type { Context, ReactNode } from "react";
import { createContext, useContext } from "react";
import { useTreatmentConsentSheet } from "#/client/features/encounters/hooks/use-treatment-consent-sheet";

export type TreatmentConsentFormContextValue = ReturnType<
	typeof useTreatmentConsentSheet
>;

const TreatmentConsentFormContext: Context<TreatmentConsentFormContextValue | null> =
	(import.meta.hot?.data.treatmentConsentFormContext as
		| Context<TreatmentConsentFormContextValue | null>
		| undefined) ??
	createContext<TreatmentConsentFormContextValue | null>(null);

if (import.meta.hot) {
	import.meta.hot.data.treatmentConsentFormContext =
		TreatmentConsentFormContext;
}

export interface TreatmentConsentFormProviderProps {
	readonly children: ReactNode;
}

export function TreatmentConsentFormProvider({
	children,
}: TreatmentConsentFormProviderProps) {
	const value = useTreatmentConsentSheet();

	return (
		<TreatmentConsentFormContext.Provider value={value}>
			<value.form.AppForm>{children}</value.form.AppForm>
		</TreatmentConsentFormContext.Provider>
	);
}

export function useTreatmentConsentFormContext(): TreatmentConsentFormContextValue {
	const context = useContext(TreatmentConsentFormContext);
	if (!context) {
		throw new Error(
			"useTreatmentConsentFormContext must be used inside <TreatmentConsentFormProvider>",
		);
	}
	return context;
}
