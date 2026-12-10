import { useCallback } from "react";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import type { CalendarMode } from "#/client/features/appointments-old/models/appointments.model";

export function useCalendarToolbar() {
	const {
		todayIso,
		selectedDate,
		calendarMode,
		setCalendarMode,
		navigateCalendarPeriod,
		jumpToToday,
	} = useAppointmentsWorkspaceContext();

	const handleModeChange = useCallback(
		(values: string[]) => {
			const next = values[0];
			if (next === "day" || next === "week" || next === "month") {
				setCalendarMode(next as CalendarMode);
			}
		},
		[setCalendarMode],
	);

	const handlePreviousPeriod = useCallback(() => {
		navigateCalendarPeriod(-1);
	}, [navigateCalendarPeriod]);

	const handleNextPeriod = useCallback(() => {
		navigateCalendarPeriod(1);
	}, [navigateCalendarPeriod]);

	return {
		calendarMode,
		handleModeChange,
		isViewingToday: selectedDate === todayIso,
		handlePreviousPeriod,
		handleNextPeriod,
		jumpToToday,
	};
}
