import { useCallback, useMemo } from "react";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments/contexts/appointments-workspace.context";
import type { CalendarMode } from "#/client/features/appointments/models/appointments.model";
import { INACTIVE_BOOKING_STATUSES } from "#/client/features/appointments/models/appointments.model";
import {
	buildWeekDates,
	formatThaiLongDateHeading,
	formatThaiMonthYearHeading,
	formatThaiWeekdayShort,
	formatThaiWeekRangeHeading,
} from "#/client/features/appointments/models/appointments-calendar.helpers";

import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function useCalendarToolbar() {
	const isMobile = useIsMobile();
	const {
		todayIso,
		selectedDate,
		setSelectedDate,
		calendarMode,
		setCalendarMode,
		navigateCalendarPeriod,
		jumpToToday,
		appointments,
		setIsMobileSidebarOpen,
	} = useAppointmentsWorkspaceContext();

	const periodHeading = useMemo(() => {
		if (calendarMode === "day") {
			return formatThaiLongDateHeading(selectedDate);
		}
		if (calendarMode === "week") {
			return formatThaiWeekRangeHeading(selectedDate);
		}
		return formatThaiMonthYearHeading(selectedDate);
	}, [calendarMode, selectedDate]);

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

	const openMobileSidebar = useCallback(() => {
		setIsMobileSidebarOpen(true);
	}, [setIsMobileSidebarOpen]);

	const weekStripDays = useMemo(() => {
		const dates = buildWeekDates(selectedDate);
		return dates.map((isoDate) => ({
			isoDate,
			weekdayShort: formatThaiWeekdayShort(isoDate),
			dayNumber: Number(isoDate.slice(8, 10)),
			isSelected: isoDate === selectedDate,
			isToday: isoDate === todayIso,
			hasActiveAppointments: appointments.some(
				(item) =>
					item.appointmentDate === isoDate &&
					!INACTIVE_BOOKING_STATUSES.has(item.bookingStatus),
			),
		}));
	}, [appointments, selectedDate, todayIso]);

	return {
		isMobile,
		calendarMode,
		handleModeChange,
		periodHeading,
		selectedDate,
		setSelectedDate,
		isViewingToday: selectedDate === todayIso,
		handlePreviousPeriod,
		handleNextPeriod,
		jumpToToday,
		openMobileSidebar,
		weekStripDays,
	};
}
