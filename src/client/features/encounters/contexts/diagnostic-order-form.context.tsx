import type { Context, ReactNode } from "react";
import { createContext, useContext } from "react";
import { useDiagnosticOrderSheet } from "#/client/features/encounters/hooks/use-diagnostic-order-sheet";

export type DiagnosticOrderFormContextValue = ReturnType<
	typeof useDiagnosticOrderSheet
>;

const DiagnosticOrderFormContext: Context<DiagnosticOrderFormContextValue | null> =
	(import.meta.hot?.data.diagnosticOrderFormContext as
		| Context<DiagnosticOrderFormContextValue | null>
		| undefined) ?? createContext<DiagnosticOrderFormContextValue | null>(null);

if (import.meta.hot) {
	import.meta.hot.data.diagnosticOrderFormContext = DiagnosticOrderFormContext;
}

export interface DiagnosticOrderFormProviderProps {
	readonly children: ReactNode;
}

export function DiagnosticOrderFormProvider({
	children,
}: DiagnosticOrderFormProviderProps) {
	const value = useDiagnosticOrderSheet();

	return (
		<DiagnosticOrderFormContext.Provider value={value}>
			<value.form.AppForm>{children}</value.form.AppForm>
		</DiagnosticOrderFormContext.Provider>
	);
}

export function useDiagnosticOrderFormContext(): DiagnosticOrderFormContextValue {
	const context = useContext(DiagnosticOrderFormContext);
	if (!context) {
		throw new Error(
			"useDiagnosticOrderFormContext must be used inside <DiagnosticOrderFormProvider>",
		);
	}
	return context;
}
