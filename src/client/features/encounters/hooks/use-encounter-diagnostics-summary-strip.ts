import { useEncounterTabDiagnosticsContext } from "#/client/features/encounters/contexts/encounter-tab-diagnostics.context";
import { formatDiagnosticAmountLabel } from "#/client/features/encounters/helpers/encounter-tab-diagnostics.helper";

export function useEncounterDiagnosticsSummaryStrip() {
	const { summaryMetrics } = useEncounterTabDiagnosticsContext();

	return {
		totalActiveOrders: summaryMetrics.totalActiveOrders,
		inHouseCount: summaryMetrics.inHouseCount,
		outsourcedCount: summaryMetrics.outsourcedCount,
		pendingCount: summaryMetrics.pendingCount,
		resultReadyCount: summaryMetrics.resultReadyCount,
		criticalOrderCount: summaryMetrics.criticalOrderCount,
		hasCriticalUnreviewed: summaryMetrics.hasCriticalUnreviewed,
		estimatedTotalLabel: formatDiagnosticAmountLabel(
			summaryMetrics.estimatedTotalBaht,
		),
	};
}
