import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import type { RecallFollowUpItemDto } from "#/shared/schemas/appointments/appointment-responses.schema";

export interface EncounterFollowUpItemContextValue {
	readonly followUp: RecallFollowUpItemDto;
}

const EncounterFollowUpItemContext =
	createContext<EncounterFollowUpItemContextValue | null>(null);

export interface EncounterFollowUpItemProviderProps {
	readonly followUp: RecallFollowUpItemDto;
	readonly children: ReactNode;
}

export function EncounterFollowUpItemProvider({
	followUp,
	children,
}: EncounterFollowUpItemProviderProps) {
	const value = useMemo<EncounterFollowUpItemContextValue>(
		() => ({ followUp }),
		[followUp],
	);

	return (
		<EncounterFollowUpItemContext.Provider value={value}>
			{children}
		</EncounterFollowUpItemContext.Provider>
	);
}

export function useEncounterFollowUpItemContext(): EncounterFollowUpItemContextValue {
	const context = useContext(EncounterFollowUpItemContext);
	if (!context) {
		throw new Error(
			"useEncounterFollowUpItemContext must be used inside <EncounterFollowUpItemProvider>",
		);
	}
	return context;
}
