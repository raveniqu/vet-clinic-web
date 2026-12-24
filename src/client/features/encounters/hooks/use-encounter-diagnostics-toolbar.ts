import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabDiagnosticsContext } from "#/client/features/encounters/contexts/encounter-tab-diagnostics.context";
import { DIAGNOSTIC_FILTER_OPTIONS } from "#/client/features/encounters/helpers/encounter-tab-diagnostics.helper";
import type { DiagnosticOrdersFilter } from "#/client/features/encounters/models/encounters-diagnostics-forms.model";

export function useEncounterDiagnosticsToolbar() {
	const { merged, transitionStatus, isTransitioningStatus } =
		useEncounterDetailContext();
	const {
		capabilities,
		diagnosticOrders,
		orderFilter,
		setOrderFilter,
		summaryMetrics,
		openOrderSheet,
	} = useEncounterTabDiagnosticsContext();

	const { encounter } = merged.detail;
	const isWaitingResults = encounter.encounterStatus === "WAITING_RESULTS";
	const showQueueHoldButton =
		capabilities.canToggleQueueHold &&
		(isWaitingResults || summaryMetrics.pendingInHouseCount > 0);

	const handleFilterChange = (nextValue: string | null) => {
		if (!nextValue) return;
		setOrderFilter(nextValue as DiagnosticOrdersFilter);
	};

	const toggleQueueHold = async () => {
		if (!capabilities.canToggleQueueHold || isTransitioningStatus) return;
		await transitionStatus({
			encounterId: encounter.encounterId,
			targetStatus: isWaitingResults ? "IN_PROGRESS" : "WAITING_RESULTS",
		});
	};

	return {
		totalOrdersCount: diagnosticOrders.length,
		orderFilter,
		filterOptions: DIAGNOSTIC_FILTER_OPTIONS,
		handleFilterChange,
		canManageNewOrders: capabilities.canManageNewOrders,
		canViewCentralQueue: capabilities.canViewCentralQueue,
		showQueueHoldButton,
		isWaitingResults,
		isTransitioningStatus,
		openOrderSheet,
		toggleQueueHold,
	};
}
