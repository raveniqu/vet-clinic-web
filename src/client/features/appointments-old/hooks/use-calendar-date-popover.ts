import { useCallback, useMemo, useState } from "react";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { INACTIVE_BOOKING_STATUSES } from "#/client/features/appointments-old/models/appointments.model";
import {
	formatThaiLongDateHeading,
	formatThaiMonthYearHeading,
	formatThaiWeekRangeHeading,
} from "#/client/features/appointments-old/models/appointments-calendar.helpers";
import {
	formatDateToIsoDate,
	parseIsoDateToUtcNoon,
} from "#/client/shared/helpers/bangkok-time.helper";

export function useCalendarDatePopover() {
	const {
		todayIso,
		selectedDate,
		setSelectedDate,
		calendarMode,
		jumpToToday,
		appointments,
		closures,
	} = useAppointmentsWorkspaceContext();
	const [isOpen, setIsOpen] = useState(false);

	const periodHeading = useMemo(() => {
		if (calendarMode === "day") {
			return formatThaiLongDateHeading(selectedDate);
		}
		if (calendarMode === "week") {
			return formatThaiWeekRangeHeading(selectedDate);
		}
		return formatThaiMonthYearHeading(selectedDate);
	}, [calendarMode, selectedDate]);

	const selectedDateObj = useMemo(
		() => parseIsoDateToUtcNoon(selectedDate),
		[selectedDate],
	);

	const appointmentDates = useMemo(() => {
		const dateMap = new Map<string, Date>();
		for (const apt of appointments) {
			if (INACTIVE_BOOKING_STATUSES.has(apt.bookingStatus)) continue;
			if (!dateMap.has(apt.appointmentDate)) {
				dateMap.set(
					apt.appointmentDate,
					parseIsoDateToUtcNoon(apt.appointmentDate),
				);
			}
		}
		return Array.from(dateMap.values());
	}, [appointments]);

	const closureDates = useMemo(() => {
		const dates: Date[] = [];
		for (const closure of closures) {
			if (closure.status !== "SCHEDULED" && closure.status !== "ACTIVE") {
				continue;
			}
			const iso = formatDateToIsoDate(new Date(closure.startAt));
			dates.push(parseIsoDateToUtcNoon(iso));
		}
		return dates;
	}, [closures]);

	const handleDateSelect = useCallback(
		(date: Date | undefined) => {
			if (!date) return;
			setSelectedDate(formatDateToIsoDate(date));
			setIsOpen(false);
		},
		[setSelectedDate],
	);

	const handleJumpToToday = useCallback(() => {
		jumpToToday();
		setIsOpen(false);
	}, [jumpToToday]);

	return {
		isOpen,
		setIsOpen,
		selectedDate,
		isViewingToday: selectedDate === todayIso,
		periodHeading,
		selectedDateObj,
		appointmentDates,
		closureDates,
		handleDateSelect,
		handleJumpToToday,
	};
}
