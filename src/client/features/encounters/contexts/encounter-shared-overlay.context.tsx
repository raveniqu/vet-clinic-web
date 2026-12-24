import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import type { EncounterListItemDto } from "#/shared/schemas/encounters/encounter-responses.schema";

export interface EncounterSharedOverlayContextValue {
	readonly cancelTarget: EncounterListItemDto | null;
	readonly requestCancelEncounter: (encounter: EncounterListItemDto) => void;
	readonly closeCancelEncounter: () => void;
}

const EncounterSharedOverlayContext =
	createContext<EncounterSharedOverlayContextValue | null>(null);

export interface EncounterSharedOverlayProviderProps {
	readonly children: ReactNode;
}

export function EncounterSharedOverlayProvider({
	children,
}: EncounterSharedOverlayProviderProps) {
	const [cancelTarget, setCancelTarget] = useState<EncounterListItemDto | null>(
		null,
	);

	const requestCancelEncounter = useCallback(
		(encounter: EncounterListItemDto) => {
			setCancelTarget(encounter);
		},
		[],
	);

	const closeCancelEncounter = useCallback(() => {
		setCancelTarget(null);
	}, []);

	const value = useMemo<EncounterSharedOverlayContextValue>(
		() => ({
			cancelTarget,
			requestCancelEncounter,
			closeCancelEncounter,
		}),
		[cancelTarget, closeCancelEncounter, requestCancelEncounter],
	);

	return (
		<EncounterSharedOverlayContext.Provider value={value}>
			{children}
		</EncounterSharedOverlayContext.Provider>
	);
}

export function useEncounterSharedOverlayContext(): EncounterSharedOverlayContextValue {
	const context = useContext(EncounterSharedOverlayContext);
	if (!context) {
		throw new Error(
			"useEncounterSharedOverlayContext must be used inside EncounterSharedOverlayProvider",
		);
	}
	return context;
}
