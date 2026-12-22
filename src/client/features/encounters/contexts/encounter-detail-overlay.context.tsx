import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";

export interface EncounterDetailOverlayContextValue {
	readonly closeSummaryOpen: boolean;
	readonly openCloseSummary: () => void;
	readonly setCloseSummaryOpen: (open: boolean) => void;
	readonly adaptivePivotOpen: boolean;
	readonly openAdaptivePivot: () => void;
	readonly setAdaptivePivotOpen: (open: boolean) => void;
	readonly markDeceasedOpen: boolean;
	readonly openMarkDeceased: () => void;
	readonly setMarkDeceasedOpen: (open: boolean) => void;
	readonly recordVitalSignOpen: boolean;
	readonly openRecordVitalSign: () => void;
	readonly setRecordVitalSignOpen: (open: boolean) => void;
}

const EncounterDetailOverlayContext =
	createContext<EncounterDetailOverlayContextValue | null>(null);

export interface EncounterDetailOverlayProviderProps {
	readonly children: ReactNode;
}

export function EncounterDetailOverlayProvider({
	children,
}: EncounterDetailOverlayProviderProps) {
	const [closeSummaryOpen, setCloseSummaryOpen] = useState(false);
	const [adaptivePivotOpen, setAdaptivePivotOpen] = useState(false);
	const [markDeceasedOpen, setMarkDeceasedOpen] = useState(false);
	const [recordVitalSignOpen, setRecordVitalSignOpen] = useState(false);

	const openCloseSummary = useCallback(() => {
		setAdaptivePivotOpen(false);
		setMarkDeceasedOpen(false);
		setRecordVitalSignOpen(false);
		setCloseSummaryOpen(true);
	}, []);

	const openAdaptivePivot = useCallback(() => {
		setCloseSummaryOpen(false);
		setMarkDeceasedOpen(false);
		setRecordVitalSignOpen(false);
		setAdaptivePivotOpen(true);
	}, []);

	const openMarkDeceased = useCallback(() => {
		setCloseSummaryOpen(false);
		setAdaptivePivotOpen(false);
		setRecordVitalSignOpen(false);
		setMarkDeceasedOpen(true);
	}, []);

	const openRecordVitalSign = useCallback(() => {
		setCloseSummaryOpen(false);
		setAdaptivePivotOpen(false);
		setMarkDeceasedOpen(false);
		setRecordVitalSignOpen(true);
	}, []);

	const value = useMemo<EncounterDetailOverlayContextValue>(
		() => ({
			closeSummaryOpen,
			openCloseSummary,
			setCloseSummaryOpen,
			adaptivePivotOpen,
			openAdaptivePivot,
			setAdaptivePivotOpen,
			markDeceasedOpen,
			openMarkDeceased,
			setMarkDeceasedOpen,
			recordVitalSignOpen,
			openRecordVitalSign,
			setRecordVitalSignOpen,
		}),
		[
			adaptivePivotOpen,
			closeSummaryOpen,
			markDeceasedOpen,
			openAdaptivePivot,
			openCloseSummary,
			openMarkDeceased,
			openRecordVitalSign,
			recordVitalSignOpen,
		],
	);

	return (
		<EncounterDetailOverlayContext.Provider value={value}>
			{children}
		</EncounterDetailOverlayContext.Provider>
	);
}

export function useEncounterDetailOverlayContext(): EncounterDetailOverlayContextValue {
	const context = useContext(EncounterDetailOverlayContext);
	if (!context) {
		throw new Error(
			"useEncounterDetailOverlayContext must be used inside EncounterDetailOverlayProvider",
		);
	}
	return context;
}
