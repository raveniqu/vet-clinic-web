import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabDiagnosticsContext } from "#/client/features/encounters/contexts/encounter-tab-diagnostics.context";

export function useEncounterDiagnosticsStatusBanner() {
	const { merged, setActiveTab, transitionStatus, isTransitioningStatus } =
		useEncounterDetailContext();
	const { capabilities, summaryMetrics } = useEncounterTabDiagnosticsContext();
	const { encounter } = merged.detail;

	const openDocumentsAmendmentsTab = () => {
		setActiveTab("documents-amendments", undefined, "documents");
	};

	const resumeFromHold = async () => {
		if (!capabilities.canToggleQueueHold || isTransitioningStatus) return;
		await transitionStatus({
			encounterId: encounter.encounterId,
			targetStatus: "IN_PROGRESS",
		});
	};

	return {
		petName: encounter.petName,
		encounterNumber: encounter.encounterNumber,
		encounterStatus: encounter.encounterStatus,
		cancellationReason: encounter.cancellationReason,
		capabilities,
		summaryMetrics,
		isTransitioningStatus,
		openDocumentsAmendmentsTab,
		resumeFromHold,
	};
}
