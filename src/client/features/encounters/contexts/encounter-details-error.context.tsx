import type { ErrorComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";

interface EncounterDetailsErrorContextValue {
	readonly error: ErrorComponentProps["error"];
	readonly reset: ErrorComponentProps["reset"];
}

const EncounterDetailsErrorContext =
	createContext<EncounterDetailsErrorContextValue | null>(null);

export function EncounterDetailsErrorProvider({
	error,
	reset,
	children,
}: ErrorComponentProps & {
	readonly children: ReactNode;
}) {
	const value = useMemo<EncounterDetailsErrorContextValue>(
		() => ({ error, reset }),
		[error, reset],
	);

	return (
		<EncounterDetailsErrorContext.Provider value={value}>
			{children}
		</EncounterDetailsErrorContext.Provider>
	);
}

export function useEncounterDetailsErrorContext(): EncounterDetailsErrorContextValue {
	const context = useContext(EncounterDetailsErrorContext);
	if (!context) {
		throw new Error(
			"useEncounterDetailsErrorContext must be used inside <EncounterDetailsErrorProvider>",
		);
	}
	return context;
}
