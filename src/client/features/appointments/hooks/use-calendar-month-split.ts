import { useCallback, useMemo } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments/contexts/appointments-workspace.context";
import { getClinicClosuresForDate } from "#/client/features/appointments/models/appointment-availability.helpers";
import { INACTIVE_BOOKING_STATUSES } from "#/client/features/appointments/models/appointments.model";
import {
	buildMonthGridCells,
	formatThaiLongDateHeading,
} from "#/client/features/appointments/models/appointments-calendar.helpers";
import type { AppointmentItemDto } from "#/shared/schemas/appointments.schema";

const THAI_WEEKDAY_HEADERS = [
	"จ.",
	"อ.",
	"พ.",
	"พฤ.",
	"ศ.",
	"ส.",
	"อา.",
] as const;

export function useCalendarMonthSplit() {
	const {
		todayIso,
		selectedDate,
		setSelectedDate,
		setCalendarMode,
		appointments,
		closures,
		scheduleExceptions,
		visibleVetKeys,
		showInactiveAppointments,
		getVetShortName,
	} = useAppointmentsWorkspaceContext();
	const { openCreateBooking, openDetailSheet } =
		useAppointmentsOverlaysContext();

	const visibleVetSet = useMemo(
		() => new Set(visibleVetKeys),
		[visibleVetKeys],
	);

	const filteredAppointments = useMemo(() => {
		return appointments.filter((item) => {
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
	}, [appointments, showInactiveAppointments, visibleVetSet]);

	const appointmentsByDate = useMemo(() => {
		const map = new Map<string, AppointmentItemDto[]>();
		for (const item of filteredAppointments) {
			const bucket = map.get(item.appointmentDate) ?? [];
			bucket.push(item);
			map.set(item.appointmentDate, bucket);
		}
		for (const list of map.values()) {
			list.sort(
				(a, b) =>
					Date.parse(a.scheduledStartAt) - Date.parse(b.scheduledStartAt),
			);
		}
		return map;
	}, [filteredAppointments]);

	const monthCells = useMemo(() => {
		const rawCells = buildMonthGridCells(selectedDate);
		return rawCells.map((cell) => {
			const dayClosures = getClinicClosuresForDate(cell.isoDate, closures);
			const dayAppointments = appointmentsByDate.get(cell.isoDate) ?? [];
			return {
				...cell,
				isToday: cell.isoDate === todayIso,
				isSelected: cell.isoDate === selectedDate,
				closure: dayClosures[0] ?? null,
				appointments: dayAppointments,
				visiblePills: dayAppointments.slice(0, 3),
				overflowCount: Math.max(0, dayAppointments.length - 3),
			};
		});
	}, [appointmentsByDate, closures, selectedDate, todayIso]);

	const selectedDateAppointments = useMemo(
		() => appointmentsByDate.get(selectedDate) ?? [],
		[appointmentsByDate, selectedDate],
	);

	const selectedDateClosure = useMemo(
		() => getClinicClosuresForDate(selectedDate, closures)[0] ?? null,
		[closures, selectedDate],
	);

	const selectedDateExceptions = useMemo(
		() =>
			scheduleExceptions.filter(
				(exc) =>
					exc.status === "ACTIVE" &&
					exc.exceptionDate === selectedDate &&
					visibleVetSet.has(exc.veterinarianId),
			),
		[scheduleExceptions, selectedDate, visibleVetSet],
	);

	const selectedDateHeading = useMemo(
		() => formatThaiLongDateHeading(selectedDate),
		[selectedDate],
	);

	const switchSelectedDateToDayView = useCallback(() => {
		setCalendarMode("day");
	}, [setCalendarMode]);

	const createOnSelectedDate = useCallback(() => {
		openCreateBooking({ appointmentDate: selectedDate });
	}, [openCreateBooking, selectedDate]);

	return {
		weekdayHeaders: THAI_WEEKDAY_HEADERS,
		monthCells,
		selectedDate,
		selectedDateHeading,
		selectedDateClosure,
		selectedDateAppointments,
		selectedDateExceptions,
		setSelectedDate,
		switchSelectedDateToDayView,
		createOnSelectedDate,
		openDetailSheet,
		getVetShortName,
	};
}
