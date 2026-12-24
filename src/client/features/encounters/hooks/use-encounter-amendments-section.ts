import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabDocumentsContext } from "#/client/features/encounters/contexts/encounter-tab-documents.context";

export function useEncounterAmendmentsSection() {
	const { setActiveTab } = useEncounterDetailContext();
	const { capabilities, amendments, openAmendmentSheet } =
		useEncounterTabDocumentsContext();

	return {
		isClosed: capabilities.isClosed,
		isCancelled: capabilities.isCancelled,
		canCreateAmendment: capabilities.canCreateAmendment,
		amendments,
		openAmendmentSheet,
		jumpToClinicalTab: () => setActiveTab("clinical"),
		jumpToSafetyTab: () => setActiveTab("safety-vaccines", "safety"),
		jumpToMedicationsTab: () => setActiveTab("medications"),
		jumpToDiagnosticsTab: () => setActiveTab("diagnostics"),
		jumpToSurgeryTab: () => setActiveTab("surgery"),
	};
}
