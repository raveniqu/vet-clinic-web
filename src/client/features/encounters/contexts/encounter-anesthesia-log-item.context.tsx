import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import type {
	EncounterAnesthesiaMonitoringLogDto,
	EncounterSurgeryRecordDto,
} from "#/shared/schemas/encounters/encounter-responses.schema";

export interface EncounterAnesthesiaLogItemContextValue {
	readonly log: EncounterAnesthesiaMonitoringLogDto;
	readonly surgery: EncounterSurgeryRecordDto;
}

const EncounterAnesthesiaLogItemContext =
	createContext<EncounterAnesthesiaLogItemContextValue | null>(null);

export interface EncounterAnesthesiaLogItemProviderProps {
	readonly log: EncounterAnesthesiaMonitoringLogDto;
	readonly surgery: EncounterSurgeryRecordDto;
	readonly children: ReactNode;
}

export function EncounterAnesthesiaLogItemProvider({
	log,
	surgery,
	children,
}: EncounterAnesthesiaLogItemProviderProps) {
	const value = useMemo<EncounterAnesthesiaLogItemContextValue>(
		() => ({
			log,
			surgery,
		}),
		[log, surgery],
	);

	return (
		<EncounterAnesthesiaLogItemContext.Provider value={value}>
			{children}
		</EncounterAnesthesiaLogItemContext.Provider>
	);
}

export function useEncounterAnesthesiaLogItemContext(): EncounterAnesthesiaLogItemContextValue {
	const context = useContext(EncounterAnesthesiaLogItemContext);
	if (!context) {
		throw new Error(
			"useEncounterAnesthesiaLogItemContext must be used inside <EncounterAnesthesiaLogItemProvider>",
		);
	}
	return context;
}
