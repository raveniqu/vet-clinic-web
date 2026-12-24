import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabDiagnosticsContext } from "#/client/features/encounters/contexts/encounter-tab-diagnostics.context";

export function useEncounterDiagnosticsOrdersList() {
	const { highlightId } = useEncounterDetailContext();
	const {
		capabilities,
		diagnosticOrders,
		filteredOrders,
		orderFilter,
		setOrderFilter,
		openOrderSheet,
	} = useEncounterTabDiagnosticsContext();

	const resetFilter = () => {
		setOrderFilter("ALL");
	};

	return {
		totalOrdersCount: diagnosticOrders.length,
		filteredOrders,
		orderFilter,
		highlightId,
		canManageNewOrders: capabilities.canManageNewOrders,
		openOrderSheet,
		resetFilter,
	};
}
