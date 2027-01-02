import { useEffect, useMemo, useRef, useState } from "react";
import { useAppointmentFilterContext } from "#/client/features/appointments/contexts/appointment/appointment-filter.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import {
	CALENDAR_HOUR_HEIGHT_PX,
	CALENDAR_PX_PER_MINUTE,
	getCalendarHourMarks,
} from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import { INACTIVE_BOOKING_STATUSES } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import type { AppointmentDayColumnModel } from "#/client/features/appointments/models/appointment/appointment.model";
import {
	getClinicBusinessIntervalsForDate,
	getClinicClosuresForDate,
} from "#/client/shared/helpers/appointment-slot-availability.helper";
import {
	addDaysToIsoDate,
	formatMinutesToHhMm,
	getBangkokMinuteOfDay,
} from "#/client/shared/helpers/bangkok-time.helper";

export function useAppointmentDayView() {
	const { selectedDateParam, todayDate, setSelectedDate } =
		useAppointmentsHeaderContext();
	const { appointments, businessHours, calendarBounds, closures } =
		useAppointmentsBoardData();
	const { showWeeklyHolidays, showInactiveAppointments } =
		useAppointmentFilterContext();

	const timelineScrollRef = useRef<HTMLDivElement | null>(null);
	const hasScrolledInitialRef = useRef(false);

	const [currentMinuteOfDay, setCurrentMinuteOfDay] = useState(() =>
		getBangkokMinuteOfDay(new Date().toISOString()),
	);

	useEffect(() => {
		const timer = setInterval(() => {
			setCurrentMinuteOfDay(getBangkokMinuteOfDay(new Date().toISOString()));
		}, 60_000);
		return () => clearInterval(timer);
	}, []);

	const hourMarks = useMemo(
		() => getCalendarHourMarks(calendarBounds),
		[calendarBounds],
	);
	const totalGridHeightPx =
		(calendarBounds.endMinute - calendarBounds.startMinute) *
		CALENDAR_PX_PER_MINUTE;

	const dayClosure = useMemo(() => {
		if (!showWeeklyHolidays) return null;
		const list = getClinicClosuresForDate(selectedDateParam, closures);
		return list[0] ?? null;
	}, [closures, selectedDateParam, showWeeklyHolidays]);

	const visibleAppointments = useMemo(() => {
		return appointments.filter((item) => {
			if (item.appointmentDate !== selectedDateParam) return false;
			if (
				!showInactiveAppointments &&
				INACTIVE_BOOKING_STATUSES.has(item.bookingStatus)
			) {
				return false;
			}
			return true;
		});
	}, [appointments, selectedDateParam, showInactiveAppointments]);

	const clinicColumn = useMemo<AppointmentDayColumnModel>(() => {
		const businessIntervals =
			businessHours !== undefined
				? getClinicBusinessIntervalsForDate(selectedDateParam, businessHours)
				: null;
		const subtitle = dayClosure
			? `คลินิกปิดทำการ (${dayClosure.closureName})`
			: businessIntervals === null
				? "กำลังใช้ตารางเวลามาตรฐาน"
				: businessIntervals.length > 0
					? `เปิดบริการ ${businessIntervals
							.map(
								(s) =>
									`${formatMinutesToHhMm(s.startMinute)}–${formatMinutesToHhMm(s.endMinute)}`,
							)
							.join(", ")} น.`
					: "วันหยุดประจำสัปดาห์คลินิก";

		return {
			columnLabel: "ตารางนัดหมายคลินิก",
			columnSubtitle: subtitle,
			appointments: visibleAppointments,
		};
	}, [businessHours, dayClosure, selectedDateParam, visibleAppointments]);

	const earliestVisibleMinuteRef = useRef<number | null>(null);
	earliestVisibleMinuteRef.current = useMemo(() => {
		if (visibleAppointments.length === 0) return null;
		let minMinute = Number.POSITIVE_INFINITY;
		for (const apt of visibleAppointments) {
			const m = getBangkokMinuteOfDay(apt.scheduledStartAt);
			if (m < minMinute) minMinute = m;
		}
		return Number.isFinite(minMinute) ? minMinute : null;
	}, [visibleAppointments]);

	const lastScrolledKeyRef = useRef<string | null>(null);

	useEffect(() => {
		if (lastScrolledKeyRef.current === selectedDateParam) return;
		const scrollEl = timelineScrollRef.current;
		if (!scrollEl) return;
		lastScrolledKeyRef.current = selectedDateParam;

		const liveMinute = getBangkokMinuteOfDay(new Date().toISOString());
		let targetMinute = 9 * 60;

		if (
			selectedDateParam === todayDate &&
			liveMinute >= calendarBounds.startMinute &&
			liveMinute <= calendarBounds.endMinute
		) {
			targetMinute = Math.max(calendarBounds.startMinute, liveMinute - 60);
		} else if (earliestVisibleMinuteRef.current !== null) {
			targetMinute = Math.max(
				calendarBounds.startMinute,
				earliestVisibleMinuteRef.current - 60,
			);
		}

		const targetTopPx = Math.max(
			0,
			(targetMinute - calendarBounds.startMinute) * CALENDAR_PX_PER_MINUTE,
		);

		const prefersReducedMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		const behavior: ScrollBehavior =
			!hasScrolledInitialRef.current || prefersReducedMotion
				? "auto"
				: "smooth";
		hasScrolledInitialRef.current = true;

		requestAnimationFrame(() => {
			scrollEl.scrollTo({
				top: targetTopPx,
				behavior,
			});
		});
	}, [
		calendarBounds.endMinute,
		calendarBounds.startMinute,
		selectedDateParam,
		todayDate,
	]);

	const isToday = selectedDateParam === todayDate;
	const showCurrentTimeLine =
		isToday &&
		currentMinuteOfDay >= calendarBounds.startMinute &&
		currentMinuteOfDay <= calendarBounds.endMinute;
	const currentTimeTopPx =
		(currentMinuteOfDay - calendarBounds.startMinute) * CALENDAR_PX_PER_MINUTE;
	const currentTimeLabel = formatMinutesToHhMm(currentMinuteOfDay);

	const goToNextOpenDay = () => {
		setSelectedDate(addDaysToIsoDate(selectedDateParam, 1));
	};

	return {
		timelineScrollRef,
		selectedDateParam,
		dayClosure,
		hourMarks,
		hourHeightPx: CALENDAR_HOUR_HEIGHT_PX,
		totalGridHeightPx,
		clinicColumn,
		goToNextOpenDay,
		showCurrentTimeLine,
		currentTimeTopPx,
		currentTimeLabel,
	};
}
