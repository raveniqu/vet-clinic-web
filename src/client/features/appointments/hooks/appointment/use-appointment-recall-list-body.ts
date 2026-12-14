import type { ChangeEvent } from "react";
import { useCallback } from "react";
import { useAppointmentRecallContext } from "#/client/features/appointments/contexts/appointment/appointment-recall.context";
import type {
	AppointmentRecallFollowUpTypeFilter,
	AppointmentRecallVaccineCategoryFilter,
} from "#/client/features/appointments/models/appointment/appointment-recall.model";

const FOLLOW_UP_FILTER_VALUES: readonly AppointmentRecallFollowUpTypeFilter[] =
	["ALL", "PHONE_CHECK", "IN_CLINIC"];

const VACCINE_FILTER_VALUES: readonly AppointmentRecallVaccineCategoryFilter[] =
	["ALL", "VACCINE", "PARASITE_CONTROL", "DEWORMING"];

function isFollowUpFilter(
	value: string,
): value is AppointmentRecallFollowUpTypeFilter {
	return FOLLOW_UP_FILTER_VALUES.includes(
		value as AppointmentRecallFollowUpTypeFilter,
	);
}

function isVaccineFilter(
	value: string,
): value is AppointmentRecallVaccineCategoryFilter {
	return VACCINE_FILTER_VALUES.includes(
		value as AppointmentRecallVaccineCategoryFilter,
	);
}

export function useAppointmentRecallListBody() {
	const {
		activeTab,
		searchInputRef,
		searchQuery,
		setSearchQuery,
		clearSearch,
		followUpTypeFilter,
		setFollowUpTypeFilter,
		vaccineCategoryFilter,
		setVaccineCategoryFilter,
		pdpaPhoneOnly,
		togglePdpaPhoneOnly,
		hasActiveFilters,
		resetFilters,
		counts,
		urgencyGroups,
		archivedItems,
		totalActionableInActiveTab,
		filteredActionableInActiveTab,
	} = useAppointmentRecallContext();

	const handleFollowUpTypeChange = useCallback(
		(nextValues: readonly string[]) => {
			const next = nextValues[0];
			if (next && isFollowUpFilter(next)) {
				setFollowUpTypeFilter(next);
			}
		},
		[setFollowUpTypeFilter],
	);

	const handleVaccineCategoryChange = useCallback(
		(nextValues: readonly string[]) => {
			const next = nextValues[0];
			if (next && isVaccineFilter(next)) {
				setVaccineCategoryFilter(next);
			}
		},
		[setVaccineCategoryFilter],
	);

	const archivedTriggerPrefix =
		activeTab === "FOLLOW_UPS"
			? "รายการที่ลงนัดแล้ว / ปิดเคสแล้ว"
			: "แผนที่ลงนัดแล้ว / รับแล้ว / ข้ามรอบแล้ว";

	const handleSearchChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setSearchQuery(event.target.value);
		},
		[setSearchQuery],
	);

	const overdueCountInActiveTab =
		activeTab === "FOLLOW_UPS"
			? counts.overdueFollowUps
			: counts.overdueVaccinePlans;

	const dueSoonCountInActiveTab =
		activeTab === "FOLLOW_UPS"
			? counts.dueSoonFollowUps
			: counts.dueSoonVaccinePlans;

	return {
		activeTab,
		searchInputRef,
		searchQuery,
		hasSearchTerm: searchQuery.trim().length > 0,
		handleSearchChange,
		clearSearch,
		followUpTypeFilter,
		handleFollowUpTypeChange,
		vaccineCategoryFilter,
		handleVaccineCategoryChange,
		pdpaPhoneOnly,
		togglePdpaPhoneOnly,
		pdpaPhoneOnlyCount: counts.pdpaPhoneOnlyInActiveTab,
		overdueCountInActiveTab,
		dueSoonCountInActiveTab,
		hasActiveFilters,
		resetFilters,
		urgencyGroups,
		archivedItems,
		totalActionableInActiveTab,
		filteredActionableInActiveTab,
		archivedTriggerPrefix,
	};
}
