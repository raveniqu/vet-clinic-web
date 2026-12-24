import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import type { EncounterTabDocumentsCapabilities } from "#/client/features/encounters/helpers/encounter-tab-documents.helper";
import {
	filterEncounterFollowUps,
	resolveEncounterTabDocumentsCapabilities,
} from "#/client/features/encounters/helpers/encounter-tab-documents.helper";
import type { EncounterFollowUpsFilter } from "#/client/features/encounters/models/encounters-documents-forms.model";
import type { RecallFollowUpItemDto } from "#/shared/schemas/appointments/appointment-responses.schema";
import type { EncounterDocumentTypeDto } from "#/shared/schemas/encounters/encounter-enums.schema";
import type {
	EncounterClinicalAmendmentItemDto,
	EncounterMedicalDocumentDto,
} from "#/shared/schemas/encounters/encounter-responses.schema";

export interface FollowUpActionDialogTargetState {
	readonly mode: "complete" | "cancel";
	readonly followUp: RecallFollowUpItemDto;
}

export interface MedicalDocumentSheetTargetState {
	readonly presetDocumentType: EncounterDocumentTypeDto;
}

export interface EncounterTabDocumentsContextValue {
	readonly capabilities: EncounterTabDocumentsCapabilities;
	readonly followUps: readonly RecallFollowUpItemDto[];
	readonly filteredFollowUps: readonly RecallFollowUpItemDto[];
	readonly followUpFilter: EncounterFollowUpsFilter;
	readonly setFollowUpFilter: (nextFilter: EncounterFollowUpsFilter) => void;
	readonly medicalDocuments: readonly EncounterMedicalDocumentDto[];
	readonly amendments: readonly EncounterClinicalAmendmentItemDto[];
	readonly followUpSheetOpen: boolean;
	readonly openFollowUpSheet: () => void;
	readonly closeFollowUpSheet: () => void;
	readonly followUpActionTarget: FollowUpActionDialogTargetState | null;
	readonly openCompleteFollowUpDialog: (
		followUp: RecallFollowUpItemDto,
	) => void;
	readonly openCancelFollowUpDialog: (followUp: RecallFollowUpItemDto) => void;
	readonly closeFollowUpActionDialog: () => void;
	readonly medicalDocumentSheetTarget: MedicalDocumentSheetTargetState | null;
	readonly openMedicalDocumentSheet: (
		presetDocumentType?: EncounterDocumentTypeDto,
	) => void;
	readonly closeMedicalDocumentSheet: () => void;
	readonly amendmentSheetOpen: boolean;
	readonly openAmendmentSheet: () => void;
	readonly closeAmendmentSheet: () => void;
}

const EncounterTabDocumentsContext =
	createContext<EncounterTabDocumentsContextValue | null>(null);

export interface EncounterTabDocumentsProviderProps {
	readonly children: ReactNode;
}

export function EncounterTabDocumentsProvider({
	children,
}: EncounterTabDocumentsProviderProps) {
	const { merged, permissions } = useEncounterDetailContext();
	const { encounter, followUps, medicalDocuments, amendments } = merged.detail;
	const allergyRecords = merged.allergyRecords;

	const capabilities = useMemo(
		() =>
			resolveEncounterTabDocumentsCapabilities({
				encounter,
				petStatus: allergyRecords?.petStatus ?? null,
				permissions,
			}),
		[allergyRecords?.petStatus, encounter, permissions],
	);

	const [followUpFilter, setFollowUpFilter] =
		useState<EncounterFollowUpsFilter>("ALL");

	const filteredFollowUps = useMemo(
		() => filterEncounterFollowUps(followUps, followUpFilter),
		[followUpFilter, followUps],
	);

	const [followUpSheetOpen, setFollowUpSheetOpen] = useState(false);
	const [followUpActionState, setFollowUpActionState] = useState<{
		readonly mode: "complete" | "cancel";
		readonly followUpId: number;
	} | null>(null);
	const [medicalDocumentSheetTarget, setMedicalDocumentSheetTarget] =
		useState<MedicalDocumentSheetTargetState | null>(null);
	const [amendmentSheetOpen, setAmendmentSheetOpen] = useState(false);

	const clearAllOverlays = useCallback(() => {
		setFollowUpSheetOpen(false);
		setFollowUpActionState(null);
		setMedicalDocumentSheetTarget(null);
		setAmendmentSheetOpen(false);
	}, []);

	const openFollowUpSheet = useCallback(() => {
		clearAllOverlays();
		setFollowUpSheetOpen(true);
	}, [clearAllOverlays]);

	const closeFollowUpSheet = useCallback(() => {
		setFollowUpSheetOpen(false);
	}, []);

	const openCompleteFollowUpDialog = useCallback(
		(followUp: RecallFollowUpItemDto) => {
			clearAllOverlays();
			setFollowUpActionState({
				mode: "complete",
				followUpId: followUp.followUpId,
			});
		},
		[clearAllOverlays],
	);

	const openCancelFollowUpDialog = useCallback(
		(followUp: RecallFollowUpItemDto) => {
			clearAllOverlays();
			setFollowUpActionState({
				mode: "cancel",
				followUpId: followUp.followUpId,
			});
		},
		[clearAllOverlays],
	);

	const closeFollowUpActionDialog = useCallback(() => {
		setFollowUpActionState(null);
	}, []);

	const openMedicalDocumentSheet = useCallback(
		(presetDocumentType?: EncounterDocumentTypeDto) => {
			clearAllOverlays();
			setMedicalDocumentSheetTarget({
				presetDocumentType:
					presetDocumentType ??
					(encounter.isEmergency ? "REFERRAL_LETTER" : "DISCHARGE_SUMMARY"),
			});
		},
		[clearAllOverlays, encounter.isEmergency],
	);

	const closeMedicalDocumentSheet = useCallback(() => {
		setMedicalDocumentSheetTarget(null);
	}, []);

	const openAmendmentSheet = useCallback(() => {
		clearAllOverlays();
		setAmendmentSheetOpen(true);
	}, [clearAllOverlays]);

	const closeAmendmentSheet = useCallback(() => {
		setAmendmentSheetOpen(false);
	}, []);

	const followUpActionTarget =
		useMemo<FollowUpActionDialogTargetState | null>(() => {
			if (!followUpActionState) return null;
			const matched = followUps.find(
				(item) => item.followUpId === followUpActionState.followUpId,
			);
			if (!matched) return null;
			return {
				mode: followUpActionState.mode,
				followUp: matched,
			};
		}, [followUpActionState, followUps]);

	const value = useMemo<EncounterTabDocumentsContextValue>(
		() => ({
			capabilities,
			followUps,
			filteredFollowUps,
			followUpFilter,
			setFollowUpFilter,
			medicalDocuments,
			amendments,
			followUpSheetOpen,
			openFollowUpSheet,
			closeFollowUpSheet,
			followUpActionTarget,
			openCompleteFollowUpDialog,
			openCancelFollowUpDialog,
			closeFollowUpActionDialog,
			medicalDocumentSheetTarget,
			openMedicalDocumentSheet,
			closeMedicalDocumentSheet,
			amendmentSheetOpen,
			openAmendmentSheet,
			closeAmendmentSheet,
		}),
		[
			amendmentSheetOpen,
			amendments,
			capabilities,
			closeAmendmentSheet,
			closeFollowUpActionDialog,
			closeFollowUpSheet,
			closeMedicalDocumentSheet,
			filteredFollowUps,
			followUpActionTarget,
			followUpFilter,
			followUpSheetOpen,
			followUps,
			medicalDocumentSheetTarget,
			medicalDocuments,
			openAmendmentSheet,
			openCancelFollowUpDialog,
			openCompleteFollowUpDialog,
			openFollowUpSheet,
			openMedicalDocumentSheet,
		],
	);

	return (
		<EncounterTabDocumentsContext.Provider value={value}>
			{children}
		</EncounterTabDocumentsContext.Provider>
	);
}

export function useEncounterTabDocumentsContext(): EncounterTabDocumentsContextValue {
	const context = useContext(EncounterTabDocumentsContext);
	if (!context) {
		throw new Error(
			"useEncounterTabDocumentsContext must be used inside <EncounterTabDocumentsProvider>",
		);
	}
	return context;
}
