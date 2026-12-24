import { useMemo } from "react";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterMedicalDocumentItemContext } from "#/client/features/encounters/contexts/encounter-medical-document-item.context";
import { useEncounterSharedOverlayContext } from "#/client/features/encounters/contexts/encounter-shared-overlay.context";
import { useEncounterTabDocumentsContext } from "#/client/features/encounters/contexts/encounter-tab-documents.context";
import { formatEncounterStartedLabel } from "#/client/features/encounters/helpers/encounter-time.helper";
import { ENCOUNTER_DOCUMENT_TYPE_LABEL_MAP } from "#/client/features/encounters/models/encounters-table.model";

export function useEncounterMedicalDocumentCard() {
	const { document } = useEncounterMedicalDocumentItemContext();
	const { merged } = useEncounterDetailContext();
	const { openPrintDocuments } = useEncounterSharedOverlayContext();
	const { capabilities } = useEncounterTabDocumentsContext();

	const view = useMemo(
		() => ({
			document,
			typeLabel: ENCOUNTER_DOCUMENT_TYPE_LABEL_MAP[document.documentType],
			issuedAtLabel: formatEncounterStartedLabel(document.issuedAt),
			canPrint: capabilities.canPrintMedicalDocument,
		}),
		[capabilities.canPrintMedicalDocument, document],
	);

	return {
		...view,
		openPrintPreview: () =>
			openPrintDocuments(merged.detail.encounter, document.documentId),
	};
}
