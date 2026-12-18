import { useCallback } from "react";
import { useClinicBusinessHoursContext } from "../contexts/clinic-business-hours.context";
import type { ClinicBusinessHoursTab } from "../models/clinic-business-hours.model";

function isClinicBusinessHoursTab(
	value: string,
): value is ClinicBusinessHoursTab {
	return value === "business-hours" || value === "business-closures";
}

export function useClinicBusinessHoursTabs() {
	const { activeTab, setActiveTab } = useClinicBusinessHoursContext();

	const handleTabChange = useCallback(
		(nextValue: string) => {
			if (isClinicBusinessHoursTab(nextValue)) {
				setActiveTab(nextValue);
			}
		},
		[setActiveTab],
	);

	return {
		activeTab,
		handleTabChange,
	};
}
