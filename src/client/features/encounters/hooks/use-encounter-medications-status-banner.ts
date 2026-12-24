import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabMedicationsContext } from "#/client/features/encounters/contexts/encounter-tab-medications.context";

export function useEncounterMedicationsStatusBanner() {
	const { merged, setActiveTab } = useEncounterDetailContext();
	const { capabilities } = useEncounterTabMedicationsContext();
	const { encounter } = merged.detail;

	const openDocumentsAmendmentsTab = () => {
		setActiveTab("documents-amendments", undefined, "documents");
	};

	return {
		petName: encounter.petName,
		cancellationReason: encounter.cancellationReason,
		isVetAssistantReadOnly: capabilities.isVetAssistantReadOnly,
		isClosed: capabilities.isClosed,
		isCancelled: capabilities.isCancelled,
		isPetDeceased: capabilities.isPetDeceased,
		openDocumentsAmendmentsTab,
	};
}
