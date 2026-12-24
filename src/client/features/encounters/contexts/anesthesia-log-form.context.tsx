import type { Context, ReactNode } from "react";
import { createContext, useContext } from "react";
import { useAnesthesiaLogSheet } from "#/client/features/encounters/hooks/use-anesthesia-log-sheet";

export type AnesthesiaLogFormContextValue = ReturnType<
	typeof useAnesthesiaLogSheet
>;

const AnesthesiaLogFormContext: Context<AnesthesiaLogFormContextValue | null> =
	(import.meta.hot?.data.anesthesiaLogFormContext as
		| Context<AnesthesiaLogFormContextValue | null>
		| undefined) ?? createContext<AnesthesiaLogFormContextValue | null>(null);

if (import.meta.hot) {
	import.meta.hot.data.anesthesiaLogFormContext = AnesthesiaLogFormContext;
}

export interface AnesthesiaLogFormProviderProps {
	readonly children: ReactNode;
}

export function AnesthesiaLogFormProvider({
	children,
}: AnesthesiaLogFormProviderProps) {
	const value = useAnesthesiaLogSheet();

	return (
		<AnesthesiaLogFormContext.Provider value={value}>
			<value.form.AppForm>{children}</value.form.AppForm>
		</AnesthesiaLogFormContext.Provider>
	);
}

export function useAnesthesiaLogFormContext(): AnesthesiaLogFormContextValue {
	const context = useContext(AnesthesiaLogFormContext);
	if (!context) {
		throw new Error(
			"useAnesthesiaLogFormContext must be used inside <AnesthesiaLogFormProvider>",
		);
	}
	return context;
}
