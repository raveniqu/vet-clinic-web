import type { ErrorComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";

interface ClinicServicesErrorContextValue {
	readonly error: ErrorComponentProps["error"];
	readonly reset: ErrorComponentProps["reset"];
}

const ClinicServicesErrorContext =
	createContext<ClinicServicesErrorContextValue | null>(null);

export function ClinicServicesErrorProvider({
	error,
	reset,
	children,
}: ErrorComponentProps & {
	readonly children: ReactNode;
}) {
	const value = useMemo<ClinicServicesErrorContextValue>(
		() => ({ error, reset }),
		[error, reset],
	);

	return (
		<ClinicServicesErrorContext.Provider value={value}>
			{children}
		</ClinicServicesErrorContext.Provider>
	);
}

export function useClinicServicesErrorContext(): ClinicServicesErrorContextValue {
	const context = useContext(ClinicServicesErrorContext);
	if (!context) {
		throw new Error(
			"useClinicServicesErrorContext must be used inside <ClinicServicesErrorProvider>",
		);
	}
	return context;
}
