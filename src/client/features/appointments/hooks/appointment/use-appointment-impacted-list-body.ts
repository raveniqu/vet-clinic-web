import { useCallback } from "react";
import { useAppointmentImpactedContext } from "#/client/features/appointments/contexts/appointment/appointment-impacted.context";
import type { ImpactedCauseFilter } from "#/client/features/appointments/models/appointment/appointment-impacted.model";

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
		(nextValues: readonly unknown[]) => {
			const next = nextValues[0];
			if (
				next === "ALL" ||
				next === "CLINIC_EXCEPTION" ||
				next === "CLINIC_CLOSURE"
			) {
				setCauseFilter(next as ImpactedCauseFilter);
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
