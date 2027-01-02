import { useCallback } from "react";
import { useAppointmentImpactedContext } from "#/client/features/appointments/contexts/appointment/appointment-impacted.context";

export function useAppointmentImpactedListBody() {
	const {
		causeFilter,
		setCauseFilter,
		pdpaPhoneOnly,
		setPdpaPhoneOnly,
		hasActiveFilters,
		resetFilters,
		counts,
		filteredCount,
		dateGroups,
		openExceptionsSheet,
		closeSheet,
	} = useAppointmentImpactedContext();

	const handleCauseFilterChange = useCallback(
		(nextValue: unknown) => {
			if (
				nextValue === "ALL" ||
				nextValue === "CLINIC_EXCEPTION" ||
				nextValue === "CLINIC_CLOSURE"
			) {
				setCauseFilter(nextValue);
			}
		},
		[setCauseFilter],
	);

	const handlePdpaToggleChange = useCallback(
		(pressed: boolean) => {
			setPdpaPhoneOnly(pressed);
		},
		[setPdpaPhoneOnly],
	);

	return {
		causeFilter,
		pdpaPhoneOnly,
		showPhoneFilter: counts.pdpaPhoneCount > 0 || pdpaPhoneOnly,
		hasActiveFilters,
		counts,
		filteredCount,
		dateGroups,
		handleCauseFilterChange,
		handlePdpaToggleChange,
		resetFilters,
		handleOpenExceptions: openExceptionsSheet,
		handleCloseSheet: closeSheet,
	};
}
