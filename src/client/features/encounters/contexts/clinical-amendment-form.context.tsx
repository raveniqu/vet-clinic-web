import type { Context, ReactNode } from "react";
import { createContext, useContext } from "react";
import { useClinicalAmendmentSheet } from "#/client/features/encounters/hooks/use-clinical-amendment-sheet";

export type ClinicalAmendmentFormContextValue = ReturnType<
	typeof useClinicalAmendmentSheet
>;

const ClinicalAmendmentFormContext: Context<ClinicalAmendmentFormContextValue | null> =
	(import.meta.hot?.data.clinicalAmendmentFormContext as
		| Context<ClinicalAmendmentFormContextValue | null>
		| undefined) ??
	createContext<ClinicalAmendmentFormContextValue | null>(null);

if (import.meta.hot) {
	import.meta.hot.data.clinicalAmendmentFormContext =
		ClinicalAmendmentFormContext;
}

export interface ClinicalAmendmentFormProviderProps {
	readonly children: ReactNode;
}

export function ClinicalAmendmentFormProvider({
	children,
}: ClinicalAmendmentFormProviderProps) {
	const value = useClinicalAmendmentSheet();

	return (
		<ClinicalAmendmentFormContext.Provider value={value}>
			<value.form.AppForm>{children}</value.form.AppForm>
		</ClinicalAmendmentFormContext.Provider>
	);
}

export function useClinicalAmendmentFormContext(): ClinicalAmendmentFormContextValue {
	const context = useContext(ClinicalAmendmentFormContext);
	if (!context) {
		throw new Error(
			"useClinicalAmendmentFormContext must be used inside <ClinicalAmendmentFormProvider>",
		);
	}
	return context;
}
