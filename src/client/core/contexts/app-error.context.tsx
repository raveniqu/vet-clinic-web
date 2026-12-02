import type { ErrorComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";

interface AppErrorContextValue {
	readonly error: ErrorComponentProps["error"];
	readonly reset: ErrorComponentProps["reset"];
}

const AppErrorContext = createContext<AppErrorContextValue | null>(null);

export function AppErrorProvider({
	error,
	reset,
	children,
}: ErrorComponentProps & {
	readonly children: ReactNode;
}) {
	const value = useMemo<AppErrorContextValue>(
		() => ({ error, reset }),
		[error, reset],
	);

	return (
		<AppErrorContext.Provider value={value}>
			{children}
		</AppErrorContext.Provider>
	);
}

export function useAppErrorContext(): AppErrorContextValue {
	const context = useContext(AppErrorContext);
	if (!context) {
		throw new Error(
			"useAppErrorContext must be used inside <AppErrorProvider>",
		);
	}
	return context;
}
