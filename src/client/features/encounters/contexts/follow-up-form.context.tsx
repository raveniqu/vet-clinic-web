import type { Context, ReactNode } from "react";
import { createContext, useContext } from "react";
import { useFollowUpSheet } from "#/client/features/encounters/hooks/use-follow-up-sheet";

export type FollowUpFormContextValue = ReturnType<typeof useFollowUpSheet>;

const FollowUpFormContext: Context<FollowUpFormContextValue | null> =
	(import.meta.hot?.data.followUpFormContext as
		| Context<FollowUpFormContextValue | null>
		| undefined) ?? createContext<FollowUpFormContextValue | null>(null);

if (import.meta.hot) {
	import.meta.hot.data.followUpFormContext = FollowUpFormContext;
}

export interface FollowUpFormProviderProps {
	readonly children: ReactNode;
}

export function FollowUpFormProvider({ children }: FollowUpFormProviderProps) {
	const value = useFollowUpSheet();

	return (
		<FollowUpFormContext.Provider value={value}>
			<value.form.AppForm>{children}</value.form.AppForm>
		</FollowUpFormContext.Provider>
	);
}

export function useFollowUpFormContext(): FollowUpFormContextValue {
	const context = useContext(FollowUpFormContext);
	if (!context) {
		throw new Error(
			"useFollowUpFormContext must be used inside <FollowUpFormProvider>",
		);
	}
	return context;
}
