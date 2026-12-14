import { useAppointmentRecallContext } from "#/client/features/appointments/contexts/appointment/appointment-recall.context";

export function useAppointmentRecallFooter() {
	const {
		counts,
		totalActionableInActiveTab,
		filteredActionableInActiveTab,
		hasActiveFilters,
		closeSheet,
	} = useAppointmentRecallContext();

	return {
		totalActionable: counts.totalActionable,
		totalOverdue: counts.totalOverdue,
		totalActionableInActiveTab,
		filteredActionableInActiveTab,
		hasActiveFilters,
		closeSheet,
	};
}
