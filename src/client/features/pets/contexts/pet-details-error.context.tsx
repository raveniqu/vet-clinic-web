import type { ErrorComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";

interface PetDetailsErrorContextValue {
	readonly error: ErrorComponentProps["error"];
	readonly reset: ErrorComponentProps["reset"];
}

const PetDetailsErrorContext =
	createContext<PetDetailsErrorContextValue | null>(null);

export function PetDetailsErrorProvider({
	error,
	reset,
	children,
}: ErrorComponentProps & {
	readonly children: ReactNode;
}) {
	const value = useMemo<PetDetailsErrorContextValue>(
		() => ({ error, reset }),
		[error, reset],
	);

	return (
		<PetDetailsErrorContext.Provider value={value}>
			{children}
		</PetDetailsErrorContext.Provider>
	);
}

export function usePetDetailsErrorContext(): PetDetailsErrorContextValue {
	const context = useContext(PetDetailsErrorContext);
	if (!context) {
		throw new Error(
			"usePetDetailsErrorContext must be used inside <PetDetailsErrorProvider>",
		);
	}
	return context;
}
