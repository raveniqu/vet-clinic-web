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
	readonly printDocsTarget: EncounterListItemDto | null;
	readonly openPrintDocuments: (encounter: EncounterListItemDto) => void;
	readonly closePrintDocuments: () => void;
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
	const [printDocsTarget, setPrintDocsTarget] =
		useState<EncounterListItemDto | null>(null);

	const requestCancelEncounter = useCallback(
		(encounter: EncounterListItemDto) => {
			setCancelTarget(encounter);
		},
		[],
	);

	const closeCancelEncounter = useCallback(() => {
		setCancelTarget(null);
	}, []);

	const openPrintDocuments = useCallback((encounter: EncounterListItemDto) => {
		setPrintDocsTarget(encounter);
	}, []);

	const closePrintDocuments = useCallback(() => {
		setPrintDocsTarget(null);
	}, []);

	const value = useMemo<EncounterSharedOverlayContextValue>(
		() => ({
			cancelTarget,
			requestCancelEncounter,
			closeCancelEncounter,
			printDocsTarget,
			openPrintDocuments,
			closePrintDocuments,
		}),
		[
			cancelTarget,
			closeCancelEncounter,
			closePrintDocuments,
			openPrintDocuments,
			printDocsTarget,
			requestCancelEncounter,
		],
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
