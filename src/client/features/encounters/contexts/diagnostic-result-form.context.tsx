import type { Context, ReactNode } from "react";
import { createContext, useContext } from "react";
import { useDiagnosticResultSheet } from "#/client/features/encounters/hooks/use-diagnostic-result-sheet";

export type DiagnosticResultFormContextValue = ReturnType<
	typeof useDiagnosticResultSheet
>;

const DiagnosticResultFormContext: Context<DiagnosticResultFormContextValue | null> =
	(import.meta.hot?.data.diagnosticResultFormContext as
		| Context<DiagnosticResultFormContextValue | null>
		| undefined) ??
	createContext<DiagnosticResultFormContextValue | null>(null);

if (import.meta.hot) {
	import.meta.hot.data.diagnosticResultFormContext =
		DiagnosticResultFormContext;
}

export interface DiagnosticResultFormProviderProps {
	readonly children: ReactNode;
}

export function DiagnosticResultFormProvider({
	children,
}: DiagnosticResultFormProviderProps) {
	const value = useDiagnosticResultSheet();

	return (
		<DiagnosticResultFormContext.Provider value={value}>
			<value.form.AppForm>{children}</value.form.AppForm>
		</DiagnosticResultFormContext.Provider>
	);
}

export function useDiagnosticResultFormContext(): DiagnosticResultFormContextValue {
	const context = useContext(DiagnosticResultFormContext);
	if (!context) {
		throw new Error(
			"useDiagnosticResultFormContext must be used inside <DiagnosticResultFormProvider>",
		);
	}
	return context;
}
