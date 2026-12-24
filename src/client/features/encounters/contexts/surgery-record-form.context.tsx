import type { Context, ReactNode } from "react";
import { createContext, useContext } from "react";
import { useSurgeryRecordSheet } from "#/client/features/encounters/hooks/use-surgery-record-sheet";

export type SurgeryRecordFormContextValue = ReturnType<
	typeof useSurgeryRecordSheet
>;

const SurgeryRecordFormContext: Context<SurgeryRecordFormContextValue | null> =
	(import.meta.hot?.data.surgeryRecordFormContext as
		| Context<SurgeryRecordFormContextValue | null>
		| undefined) ?? createContext<SurgeryRecordFormContextValue | null>(null);

if (import.meta.hot) {
	import.meta.hot.data.surgeryRecordFormContext = SurgeryRecordFormContext;
}

export interface SurgeryRecordFormProviderProps {
	readonly children: ReactNode;
}

export function SurgeryRecordFormProvider({
	children,
}: SurgeryRecordFormProviderProps) {
	const value = useSurgeryRecordSheet();

	return (
		<SurgeryRecordFormContext.Provider value={value}>
			<value.form.AppForm>{children}</value.form.AppForm>
		</SurgeryRecordFormContext.Provider>
	);
}

export function useSurgeryRecordFormContext(): SurgeryRecordFormContextValue {
	const context = useContext(SurgeryRecordFormContext);
	if (!context) {
		throw new Error(
			"useSurgeryRecordFormContext must be used inside <SurgeryRecordFormProvider>",
		);
	}
	return context;
}
