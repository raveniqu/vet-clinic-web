import { useCallback, useMemo } from "react";
import { useAppointmentFilterContext } from "#/client/features/appointments/contexts/appointment/appointment-filter.context";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { formatThaiTimeRangeFromIsos } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import {
	getScheduleExceptionTypeLabel,
	INACTIVE_BOOKING_STATUSES,
} from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import { formatFullThaiDate } from "#/client/shared/helpers/appointment-date.helper";
import { getClinicClosuresForDate } from "#/client/shared/helpers/appointment-slot-availability.helper";

export function useAppointmentSchedule() {
	const { selectedDateParam, setDateAndRange } = useAppointmentsHeaderContext();
	const { appointments, closures, scheduleExceptions } =
		useAppointmentsBoardData();
	const { showWeeklyHolidays, showScheduleOverlays, showInactiveAppointments } =
		useAppointmentFilterContext();
	const { openCreateBooking, openScheduleExceptions } =
		useAppointmentOverlayContext();

	const selectedDateHeading = useMemo(
		() => formatFullThaiDate(selectedDateParam),
		[selectedDateParam],
	);

	const selectedDateClosure = useMemo(() => {
		if (!showWeeklyHolidays) return null;
		return getClinicClosuresForDate(selectedDateParam, closures)[0] ?? null;
	}, [closures, selectedDateParam, showWeeklyHolidays]);

	const selectedDateAppointments = useMemo(() => {
		return appointments
			.filter((item) => {
				if (item.appointmentDate !== selectedDateParam) return false;
				if (
					!showInactiveAppointments &&
					INACTIVE_BOOKING_STATUSES.has(item.bookingStatus)
				) {
					return false;
				}
				return true;
			})
			.sort(
				(a, b) =>
					Date.parse(a.scheduledStartAt) - Date.parse(b.scheduledStartAt),
			);
	}, [appointments, selectedDateParam, showInactiveAppointments]);

	const selectedDateScheduleBlocks = useMemo(() => {
		if (!showScheduleOverlays) return [];

		return scheduleExceptions
			.filter(
				(exc) =>
					exc.status === "ACTIVE" && exc.exceptionDate === selectedDateParam,
			)
			.map((exc) => ({
				key: `exc-${exc.scheduleExceptionId}`,
				exceptionId: exc.scheduleExceptionId as number | undefined,
				title: getScheduleExceptionTypeLabel(exc.exceptionType),
				description: `${formatThaiTimeRangeFromIsos(exc.startAt, exc.endAt)}${exc.reason ? ` — ${exc.reason}` : ""}`,
			}));
	}, [scheduleExceptions, selectedDateParam, showScheduleOverlays]);

	const switchSelectedDateToDayView = useCallback(() => {
		setDateAndRange(selectedDateParam, "day");
	}, [selectedDateParam, setDateAndRange]);

	const createOnSelectedDate = useCallback(() => {
		openCreateBooking({ appointmentDate: selectedDateParam });
	}, [openCreateBooking, selectedDateParam]);

	const openScheduleException = useCallback(
		(exceptionId: number) => {
			openScheduleExceptions({
				tab: "list",
				highlightExceptionId: exceptionId,
				initialDateScope: "selectedDate",
			});
		},
		[openScheduleExceptions],
	);

	return {
		selectedDateHeading,
		selectedDateClosure,
		selectedDateAppointments,
		selectedDateScheduleBlocks,
		switchSelectedDateToDayView,
		createOnSelectedDate,
		openScheduleException,
	};
}
