import { useCallback } from "react";
import { useAppointmentImpactedContext } from "#/client/features/appointments/contexts/appointment/appointment-impacted.context";
import type { ImpactedCauseFilter } from "#/client/features/appointments/models/appointment/appointment-impacted.model";

export function useAppointmentImpactedListBody() {
	const {
		causeFilter,
		setCauseFilter,
		pdpaPhoneOnly,
		setPdpaPhoneOnly,
		vetFilter,
		setVetFilter,
		hasActiveFilters,
		resetFilters,
		vetFilterOptions,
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
				next === "VET_DISRUPTION" ||
				next === "CLINIC_CLOSURE"
			) {
				setCauseFilter(next as ImpactedCauseFilter);
			}
		},
		[setCauseFilter],
	);

	const handleVetFilterChange = useCallback(
		(nextValue: string | null) => {
			if (!nextValue || nextValue === "ALL") {
				setVetFilter("ALL");
				return;
			}
			const parsed = Number(nextValue);
			if (Number.isFinite(parsed) && parsed > 0) {
				setVetFilter(parsed);
			}
		},
		[setVetFilter],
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
		vetFilterValue: vetFilter === "ALL" ? "ALL" : String(vetFilter),
		vetFilterOptions,
		hasActiveFilters,
		counts,
		filteredCount,
		dateGroups,
		handleCauseFilterChange,
		handlePdpaToggleChange,
		handleVetFilterChange,
		resetFilters,
		handleOpenExceptions: openExceptionsSheet,
		handleCloseSheet: closeSheet,
	};
}
