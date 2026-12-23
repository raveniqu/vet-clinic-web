import type { Context, ReactNode } from "react";
import { createContext, useContext } from "react";
import { useAllergyRecordSheet } from "#/client/features/encounters/hooks/use-allergy-record-sheet";

export type AllergyRecordFormContextValue = ReturnType<
	typeof useAllergyRecordSheet
>;

const AllergyRecordFormContext: Context<AllergyRecordFormContextValue | null> =
	(import.meta.hot?.data.allergyRecordFormContext as
		| Context<AllergyRecordFormContextValue | null>
		| undefined) ?? createContext<AllergyRecordFormContextValue | null>(null);

if (import.meta.hot) {
	import.meta.hot.data.allergyRecordFormContext = AllergyRecordFormContext;
}

export interface AllergyRecordFormProviderProps {
	readonly children: ReactNode;
}

export function AllergyRecordFormProvider({
	children,
}: AllergyRecordFormProviderProps) {
	const value = useAllergyRecordSheet();

	return (
		<AllergyRecordFormContext.Provider value={value}>
			<value.form.AppForm>{children}</value.form.AppForm>
		</AllergyRecordFormContext.Provider>
	);
}

export function useAllergyRecordFormContext(): AllergyRecordFormContextValue {
	const context = useContext(AllergyRecordFormContext);
	if (!context) {
		throw new Error(
			"useAllergyRecordFormContext must be used inside <AllergyRecordFormProvider>",
		);
	}
	return context;
}
