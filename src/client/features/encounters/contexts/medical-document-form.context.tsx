import type { Context, ReactNode } from "react";
import { createContext, useContext } from "react";
import { useMedicalDocumentSheet } from "#/client/features/encounters/hooks/use-medical-document-sheet";

export type MedicalDocumentFormContextValue = ReturnType<
	typeof useMedicalDocumentSheet
>;

const MedicalDocumentFormContext: Context<MedicalDocumentFormContextValue | null> =
	(import.meta.hot?.data.medicalDocumentFormContext as
		| Context<MedicalDocumentFormContextValue | null>
		| undefined) ?? createContext<MedicalDocumentFormContextValue | null>(null);

if (import.meta.hot) {
	import.meta.hot.data.medicalDocumentFormContext = MedicalDocumentFormContext;
}

export interface MedicalDocumentFormProviderProps {
	readonly children: ReactNode;
}

export function MedicalDocumentFormProvider({
	children,
}: MedicalDocumentFormProviderProps) {
	const value = useMedicalDocumentSheet();

	return (
		<MedicalDocumentFormContext.Provider value={value}>
			<value.form.AppForm>{children}</value.form.AppForm>
		</MedicalDocumentFormContext.Provider>
	);
}

export function useMedicalDocumentFormContext(): MedicalDocumentFormContextValue {
	const context = useContext(MedicalDocumentFormContext);
	if (!context) {
		throw new Error(
			"useMedicalDocumentFormContext must be used inside <MedicalDocumentFormProvider>",
		);
	}
	return context;
}
