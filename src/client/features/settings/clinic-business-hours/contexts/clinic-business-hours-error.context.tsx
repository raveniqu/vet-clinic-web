import type { ErrorComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";

interface ClinicBusinessHoursErrorContextValue {
	readonly error: ErrorComponentProps["error"];
	readonly reset: ErrorComponentProps["reset"];
}

const ClinicBusinessHoursErrorContext =
	createContext<ClinicBusinessHoursErrorContextValue | null>(null);

export function ClinicBusinessHoursErrorProvider({
	error,
	reset,
	children,
}: ErrorComponentProps & {
	readonly children: ReactNode;
}) {
	const value = useMemo<ClinicBusinessHoursErrorContextValue>(
		() => ({ error, reset }),
		[error, reset],
	);

	return (
		<ClinicBusinessHoursErrorContext.Provider value={value}>
			{children}
		</ClinicBusinessHoursErrorContext.Provider>
	);
}

export function useClinicBusinessHoursErrorContext(): ClinicBusinessHoursErrorContextValue {
	const context = useContext(ClinicBusinessHoursErrorContext);
	if (!context) {
		throw new Error(
			"useClinicBusinessHoursErrorContext must be used inside <ClinicBusinessHoursErrorProvider>",
		);
	}
	return context;
}
