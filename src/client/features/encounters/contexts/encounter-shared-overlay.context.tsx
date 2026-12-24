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
	readonly initialDocumentId: number | null;
	readonly openPrintDocuments: (
		encounter: EncounterListItemDto,
		initialDocumentId?: number | null,
	) => void;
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
	const [initialDocumentId, setInitialDocumentId] = useState<number | null>(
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

	const openPrintDocuments = useCallback(
		(
			encounter: EncounterListItemDto,
			nextInitialDocumentId?: number | null,
		) => {
			setPrintDocsTarget(encounter);
			setInitialDocumentId(nextInitialDocumentId ?? null);
		},
		[],
	);

	const closePrintDocuments = useCallback(() => {
		setPrintDocsTarget(null);
		setInitialDocumentId(null);
	}, []);

	const value = useMemo<EncounterSharedOverlayContextValue>(
		() => ({
			cancelTarget,
			requestCancelEncounter,
			closeCancelEncounter,
			printDocsTarget,
			initialDocumentId,
			openPrintDocuments,
			closePrintDocuments,
		}),
		[
			cancelTarget,
			closeCancelEncounter,
			closePrintDocuments,
			initialDocumentId,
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
