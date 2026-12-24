import { ClinicalAmendmentSheet } from "#/client/features/encounters/components/details/tab-documents/clinical-amendment-sheet";
import { EncounterDocumentsSectionSwitcher } from "#/client/features/encounters/components/details/tab-documents/encounter-documents-section-switcher";
import { EncounterDocumentsStatusBanner } from "#/client/features/encounters/components/details/tab-documents/encounter-documents-status-banner";
import { FollowUpActionDialog } from "#/client/features/encounters/components/details/tab-documents/follow-up-action-dialog";
import { FollowUpSheet } from "#/client/features/encounters/components/details/tab-documents/follow-up-sheet";
import { MedicalDocumentSheet } from "#/client/features/encounters/components/details/tab-documents/medical-document-sheet";
import { EncounterTabDocumentsProvider } from "#/client/features/encounters/contexts/encounter-tab-documents.context";

export function EncounterTabDocuments() {
	return (
		<EncounterTabDocumentsProvider>
			<div className="flex flex-col gap-4">
				<EncounterDocumentsStatusBanner />
				<EncounterDocumentsSectionSwitcher />
			</div>

			<FollowUpSheet />
			<FollowUpActionDialog />
			<MedicalDocumentSheet />
			<ClinicalAmendmentSheet />
		</EncounterTabDocumentsProvider>
	);
}
