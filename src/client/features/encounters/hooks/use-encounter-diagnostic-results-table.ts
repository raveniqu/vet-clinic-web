import { useEncounterDiagnosticOrderItemContext } from "#/client/features/encounters/contexts/encounter-diagnostic-order-item.context";
import { DIAGNOSTIC_ABNORMAL_FLAG_META } from "#/client/features/encounters/helpers/encounter-tab-diagnostics.helper";

export function useEncounterDiagnosticResultsTable() {
	const { order } = useEncounterDiagnosticOrderItemContext();

	const rows = order.results.map((result) => ({
		...result,
		flagMeta: DIAGNOSTIC_ABNORMAL_FLAG_META[result.abnormalFlag],
	}));

	return {
		rows,
		hasRows: rows.length > 0,
	};
}
