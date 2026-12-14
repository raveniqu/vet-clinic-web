import { useAppointmentImpactedContext } from "#/client/features/appointments/contexts/appointment/appointment-impacted.context";

export function useAppointmentImpactedFooter() {
	const {
		counts,
		filteredCount,
		hasActiveFilters,
		openExceptionsSheet,
		closeSheet,
	} = useAppointmentImpactedContext();

	return {
		totalCount: counts.totalCount,
		filteredCount,
		hasActiveFilters,
		handleOpenExceptions: openExceptionsSheet,
		handleClose: closeSheet,
	};
}
