import { EncounterDetailsWorkspace } from "../components/details/chrome/encounter-details-workspace";
import { AdaptivePivotTypeDialog } from "../components/dialogs/adaptive-pivot-type-dialog";
import { CancelEncounterDialog } from "../components/dialogs/cancel-encounter-dialog";
import { CloseEncounterSummaryDialog } from "../components/dialogs/close-encounter-summary-dialog";
import { MarkPetDeceasedDialog } from "../components/dialogs/mark-pet-deceased-dialog";
import { EncounterPrintDocumentsSheet } from "../components/sheets/encounter-print-documents-sheet";
import { EncounterDetailProvider } from "../contexts/encounter-detail.context";
import { EncounterDetailOverlayProvider } from "../contexts/encounter-detail-overlay.context";
import { EncounterSharedOverlayProvider } from "../contexts/encounter-shared-overlay.context";

export function EncounterDetailsScreen() {
	return (
		<EncounterSharedOverlayProvider>
			<EncounterDetailProvider>
				<EncounterDetailOverlayProvider>
					<EncounterDetailsWorkspace />
					<CloseEncounterSummaryDialog />
					<AdaptivePivotTypeDialog />
					<MarkPetDeceasedDialog />
					<EncounterPrintDocumentsSheet />
					<CancelEncounterDialog />
				</EncounterDetailOverlayProvider>
			</EncounterDetailProvider>
		</EncounterSharedOverlayProvider>
	);
}
