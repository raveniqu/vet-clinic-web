import { useEffect, useMemo, useRef, useState } from "react";
import { useAppointmentFilterContext } from "#/client/features/appointments/contexts/appointment/appointment-filter.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import {
	buildScheduleOverlayZones,
	buildWeekDates,
	CALENDAR_HOUR_HEIGHT_PX,
	CALENDAR_PX_PER_MINUTE,
	formatThaiWeekdayShort,
	getCalendarHourMarks,
	layoutOverlappingEvents,
} from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import { INACTIVE_BOOKING_STATUSES } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import type { AppointmentWeekColumnModel } from "#/client/features/appointments/models/appointment/appointment.model";
import {
	getClinicBusinessIntervalsForDate,
	getClinicClosuresForDate,
} from "#/client/shared/helpers/appointment-slot-availability.helper";
import {
	formatMinutesToHhMm,
	getBangkokMinuteOfDay,
} from "#/client/shared/helpers/bangkok-time.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";

export function useAppointmentWeekView() {
	const { selectedDateParam, todayDate } = useAppointmentsHeaderContext();
	const {
		appointments,
		businessHours,
		calendarBounds,
		closures,
		workSchedules,
		approvedLeaves,
		scheduleExceptions,
	} = useAppointmentsBoardData();
	const {
		visibleVetKeys,
		showWeeklyHolidays,
		setShowWeeklyHolidays,
		showScheduleOverlays,
		showInactiveAppointments,
	} = useAppointmentFilterContext();

	const weekDates = useMemo(
		() => buildWeekDates(selectedDateParam),
		[selectedDateParam],
	);
	const timelineScrollRef = useRef<HTMLDivElement | null>(null);
	const lastWeekScrollRef = useRef<string | null>(null);

	const [currentMinuteOfDay, setCurrentMinuteOfDay] = useState(() =>
		getBangkokMinuteOfDay(new Date().toISOString()),
	);

	useEffect(() => {
		const timer = setInterval(() => {
			setCurrentMinuteOfDay(getBangkokMinuteOfDay(new Date().toISOString()));
		}, 60_000);
		return () => clearInterval(timer);
	}, []);

	useEffect(() => {
		const weekKey = weekDates[0] ?? selectedDateParam;
		if (lastWeekScrollRef.current === weekKey) return;
		const scrollEl = timelineScrollRef.current;
		if (!scrollEl) return;
		lastWeekScrollRef.current = weekKey;

		const liveMinute = getBangkokMinuteOfDay(new Date().toISOString());
		const includesToday = weekDates.includes(todayDate);
		const targetMinute =
			includesToday &&
			liveMinute >= calendarBounds.startMinute &&
			liveMinute <= calendarBounds.endMinute
				? Math.max(calendarBounds.startMinute, liveMinute - 60)
				: Math.max(calendarBounds.startMinute, 9 * 60);
		const targetTopPx = Math.max(
			0,
			(targetMinute - calendarBounds.startMinute) * CALENDAR_PX_PER_MINUTE,
		);
		requestAnimationFrame(() => {
			scrollEl.scrollTo({ top: targetTopPx, behavior: "auto" });
		});
	}, [
		calendarBounds.endMinute,
		calendarBounds.startMinute,
		selectedDateParam,
		todayDate,
		weekDates,
	]);

	const hourMarks = useMemo(
		() => getCalendarHourMarks(calendarBounds),
		[calendarBounds],
	);
	const totalGridHeightPx =
		(calendarBounds.endMinute - calendarBounds.startMinute) *
		CALENDAR_PX_PER_MINUTE;

	const visibleVetSet = useMemo(
		() => new Set(visibleVetKeys),
		[visibleVetKeys],
	);

	// Show vet schedule overlays in Week view when exactly 1 vet is visible (e.g., single-owner clinic or single filtered vet)
	const singleOverlayVetId = useMemo(() => {
		const selectedVetIds = visibleVetKeys.filter(
			(key): key is number => typeof key === "number",
		);
		return selectedVetIds.length === 1 ? (selectedVetIds[0] ?? null) : null;
	}, [visibleVetKeys]);

	const currentTimeLine = useMemo(() => {
		if (
			currentMinuteOfDay < calendarBounds.startMinute ||
			currentMinuteOfDay > calendarBounds.endMinute
		) {
			return null;
		}
		return {
			topPx:
				(currentMinuteOfDay - calendarBounds.startMinute) *
				CALENDAR_PX_PER_MINUTE,
			label: formatMinutesToHhMm(currentMinuteOfDay),
		};
	}, [
		calendarBounds.endMinute,
		calendarBounds.startMinute,
		currentMinuteOfDay,
	]);

	const dayColumns = useMemo<readonly AppointmentWeekColumnModel[]>(() => {
		const columns: AppointmentWeekColumnModel[] = [];

		for (const isoDate of weekDates) {
			const isWeeklyHoliday =
				businessHours !== undefined &&
				getClinicBusinessIntervalsForDate(isoDate, businessHours).length === 0;
			if (!showWeeklyHolidays && isWeeklyHoliday) {
				continue;
			}

			const dayClosures = getClinicClosuresForDate(isoDate, closures);
			const dayApts = appointments.filter((item) => {
				if (item.appointmentDate !== isoDate) return false;
				if (
					!showInactiveAppointments &&
					INACTIVE_BOOKING_STATUSES.has(item.bookingStatus)
				) {
					return false;
				}
				const vetKey =
					item.veterinarianId === null ? "UNASSIGNED" : item.veterinarianId;
				return visibleVetSet.has(vetKey);
			});

			const overlayZones = buildScheduleOverlayZones({
				isoDate,
				veterinarianId: singleOverlayVetId,
				businessHours,
				calendarBounds,
				closures,
				workSchedules,
				approvedLeaves,
				scheduleExceptions,
				showBusinessHoursOverlay: showWeeklyHolidays,
				showVetScheduleOverlays:
					showScheduleOverlays && singleOverlayVetId !== null,
			});

			const isToday = isoDate === todayDate;
			columns.push({
				columnId: `week:${isoDate}`,
				isoDate,
				weekdayShort: formatThaiWeekdayShort(isoDate),
				shortDateLabel: formatThaiShortDate(isoDate),
				dayNumber: Number(isoDate.slice(8, 10)),
				isToday,
				isSelected: isoDate === selectedDateParam,
				isWeeklyHoliday,
				closure: dayClosures[0] ?? null,
				overlayZones,
				positionedEvents: layoutOverlappingEvents(dayApts),
				currentTimeLine: isToday ? currentTimeLine : null,
			});
		}

		return columns;
	}, [
		appointments,
		approvedLeaves,
		businessHours,
		calendarBounds,
		closures,
		currentTimeLine,
		scheduleExceptions,
		selectedDateParam,
		showInactiveAppointments,
		showScheduleOverlays,
		showWeeklyHolidays,
		singleOverlayVetId,
		todayDate,
		visibleVetSet,
		weekDates,
		workSchedules,
	]);

	return {
		timelineScrollRef,
		hourMarks,
		hourHeightPx: CALENDAR_HOUR_HEIGHT_PX,
		totalGridHeightPx,
		dayColumns,
		hasNoColumns: dayColumns.length === 0,
		showWeeklyHolidays,
		enableWeeklyHolidays: () => setShowWeeklyHolidays(true),
	};
}
