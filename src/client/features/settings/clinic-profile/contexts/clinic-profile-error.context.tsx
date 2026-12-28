import type { ErrorComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";

interface ClinicProfileErrorContextValue {
	readonly error: ErrorComponentProps["error"];
	readonly reset: ErrorComponentProps["reset"];
}

const ClinicProfileErrorContext =
	createContext<ClinicProfileErrorContextValue | null>(null);

export function ClinicProfileErrorProvider({
	error,
	reset,
	children,
}: ErrorComponentProps & {
	readonly children: ReactNode;
}) {
	const value = useMemo<ClinicProfileErrorContextValue>(
		() => ({ error, reset }),
		[error, reset],
	);

	return (
		<ClinicProfileErrorContext.Provider value={value}>
			{children}
		</ClinicProfileErrorContext.Provider>
	);
}

export function useClinicProfileErrorContext(): ClinicProfileErrorContextValue {
	const context = useContext(ClinicProfileErrorContext);
	if (!context) {
		throw new Error(
			"useClinicProfileErrorContext must be used inside <ClinicProfileErrorProvider>",
		);
	}
	return context;
}
