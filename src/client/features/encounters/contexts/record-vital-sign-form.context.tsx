import type { Context, ReactNode } from "react";
import { createContext, useContext } from "react";
import { useRecordVitalSignSheet } from "#/client/features/encounters/hooks/use-record-vital-sign-sheet";

export type RecordVitalSignFormContextValue = ReturnType<
	typeof useRecordVitalSignSheet
>;

const RecordVitalSignFormContext: Context<RecordVitalSignFormContextValue | null> =
	(import.meta.hot?.data.recordVitalSignFormContext as
		| Context<RecordVitalSignFormContextValue | null>
		| undefined) ?? createContext<RecordVitalSignFormContextValue | null>(null);

if (import.meta.hot) {
	import.meta.hot.data.recordVitalSignFormContext = RecordVitalSignFormContext;
}

export interface RecordVitalSignFormProviderProps {
	readonly children: ReactNode;
}

export function RecordVitalSignFormProvider({
	children,
}: RecordVitalSignFormProviderProps) {
	const value = useRecordVitalSignSheet();

	return (
		<RecordVitalSignFormContext.Provider value={value}>
			<value.form.AppForm>{children}</value.form.AppForm>
		</RecordVitalSignFormContext.Provider>
	);
}

export function useRecordVitalSignFormContext(): RecordVitalSignFormContextValue {
	const context = useContext(RecordVitalSignFormContext);
	if (!context) {
		throw new Error(
			"useRecordVitalSignFormContext must be used inside <RecordVitalSignFormProvider>",
		);
	}
	return context;
}
