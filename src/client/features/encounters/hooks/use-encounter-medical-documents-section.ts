import { useEncounterTabDocumentsContext } from "#/client/features/encounters/contexts/encounter-tab-documents.context";

export function useEncounterMedicalDocumentsSection() {
	const { capabilities, medicalDocuments, openMedicalDocumentSheet } =
		useEncounterTabDocumentsContext();

	return {
		capabilities,
		medicalDocuments,
		openAutoReferralSheet: () => openMedicalDocumentSheet("REFERRAL_LETTER"),
		openCreateDocumentSheet: () => openMedicalDocumentSheet(),
	};
}
