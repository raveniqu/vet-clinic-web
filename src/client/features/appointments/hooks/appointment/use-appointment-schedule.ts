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
import {
	getClinicClosuresForDate,
	getVetLeavesForDate,
} from "#/client/shared/helpers/appointment-slot-availability.helper";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function useAppointmentSchedule() {
	const isMobile = useIsMobile();
	const { selectedDateParam, setDateAndRange } = useAppointmentsHeaderContext();
	const {
		vets,
		appointments,
		closures,
		approvedLeaves,
		scheduleExceptions,
		getVetShortName,
	} = useAppointmentsBoardData();
	const {
		visibleVetKeys,
		mobileVetFilter,
		showWeeklyHolidays,
		showScheduleOverlays,
		showInactiveAppointments,
	} = useAppointmentFilterContext();
	const { openCreateBooking, openScheduleExceptions } =
		useAppointmentOverlayContext();

	const visibleVetSet = useMemo(
		() => new Set(visibleVetKeys),
		[visibleVetKeys],
	);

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
				if (isMobile && mobileVetFilter !== "ALL") {
					if (mobileVetFilter === "UNASSIGNED") {
						return item.veterinarianId === null;
					}
					return item.veterinarianId === mobileVetFilter;
				}
				const vetKey =
					item.veterinarianId === null ? "UNASSIGNED" : item.veterinarianId;
				return visibleVetSet.has(vetKey);
			})
			.sort(
				(a, b) =>
					Date.parse(a.scheduledStartAt) - Date.parse(b.scheduledStartAt),
			);
	}, [
		appointments,
		isMobile,
		mobileVetFilter,
		selectedDateParam,
		showInactiveAppointments,
		visibleVetSet,
	]);

	const selectedDateScheduleBlocks = useMemo(() => {
		if (!showScheduleOverlays) return [];

		const matchesVetFilter = (vetId: number) => {
			if (isMobile && mobileVetFilter !== "ALL") {
				if (mobileVetFilter === "UNASSIGNED") return false;
				return vetId === mobileVetFilter;
			}
			return visibleVetSet.has(vetId);
		};

		const leaveItems = vets.flatMap((vet) => {
			if (!matchesVetFilter(vet.employeeId)) return [];
			return getVetLeavesForDate(
				vet.employeeId,
				selectedDateParam,
				approvedLeaves,
			).map((leave) => ({
				key: `leave-${leave.leaveId}`,
				exceptionId: undefined as number | undefined,
				title: `${getVetShortName(vet.employeeId)} · ลางาน (อนุมัติแล้ว)`,
				description: `${formatThaiTimeRangeFromIsos(leave.startAt, leave.endAt)}${leave.reason ? ` — ${leave.reason}` : ""}`,
			}));
		});

		const exceptionItems = scheduleExceptions
			.filter(
				(exc) =>
					exc.status === "ACTIVE" &&
					exc.exceptionDate === selectedDateParam &&
					matchesVetFilter(exc.veterinarianId),
			)
			.map((exc) => ({
				key: `exc-${exc.scheduleExceptionId}`,
				exceptionId: exc.scheduleExceptionId as number | undefined,
				title: `${getVetShortName(exc.veterinarianId)} · ${getScheduleExceptionTypeLabel(exc.exceptionType)}`,
				description: `${formatThaiTimeRangeFromIsos(exc.startAt, exc.endAt)}${exc.reason ? ` — ${exc.reason}` : ""}`,
			}));

		return [...leaveItems, ...exceptionItems];
	}, [
		approvedLeaves,
		getVetShortName,
		isMobile,
		mobileVetFilter,
		scheduleExceptions,
		selectedDateParam,
		showScheduleOverlays,
		vets,
		visibleVetSet,
	]);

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
