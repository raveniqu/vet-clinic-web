import { useCallback, useMemo } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import {
	getAppointmentTypeLabel,
	getBookingStatusMeta,
	getScheduleExceptionTypeLabel,
} from "#/client/features/appointments-old/models/appointment-transitions.helpers";
import {
	APPOINTMENT_TYPE_VISUAL_MAP,
	INACTIVE_BOOKING_STATUSES,
} from "#/client/features/appointments-old/models/appointments.model";
import {
	addMonthsToIsoDate,
	buildMonthGridCells,
	formatThaiShortMonthYearHeading,
	formatThaiTimeOnly,
	formatThaiTimeRangeFromIsos,
} from "#/client/features/appointments-old/models/appointments-calendar.helpers";
import { getClinicClosuresForDate } from "#/client/shared/helpers/appointment-slot-availability.helper";
import {
	addDaysToIsoDate,
	getIsoDayOfWeek,
} from "#/client/shared/helpers/bangkok-time.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import type { AppointmentItemDto } from "#/shared/schemas/appointments-old.schema";

const THAI_WEEKDAY_HEADERS = ["จ", "อ", "พ", "พฤ", "ศ", "ส", "อา"] as const;

export function useCalendarMobileView() {
	const {
		todayIso,
		selectedDate,
		setSelectedDate,
		jumpToToday,
		vets,
		mobileVetFilter,
		setMobileVetFilter,
		appointments,
		closures,
		scheduleExceptions,
		showInactiveAppointments,
		getVetShortName,
	} = useAppointmentsWorkspaceContext();
	const { openCreateBooking, openDetailSheet } =
		useAppointmentsOverlaysContext();

	const vetFilterOptions = useMemo(
		() => [
			{ value: "ALL", label: "หมอทุกท่าน" },
			...vets.map((vet) => ({
				value: String(vet.employeeId),
				label: vet.shortName,
			})),
			{ value: "UNASSIGNED", label: "ไม่ระบุหมอ" },
		],
		[vets],
	);

	const selectedVetValue =
		mobileVetFilter === "ALL"
			? "ALL"
			: mobileVetFilter === "UNASSIGNED"
				? "UNASSIGNED"
				: String(mobileVetFilter);

	const handleVetFilterChange = useCallback(
		(nextValue: string | null) => {
			if (!nextValue) return;
			if (nextValue === "ALL" || nextValue === "UNASSIGNED") {
				setMobileVetFilter(nextValue);
				return;
			}
			const parsed = Number(nextValue);
			if (Number.isFinite(parsed)) {
				setMobileVetFilter(parsed);
			}
		},
		[setMobileVetFilter],
	);

	const filteredAppointments = useMemo(() => {
		return appointments.filter((item) => {
			if (
				!showInactiveAppointments &&
				INACTIVE_BOOKING_STATUSES.has(item.bookingStatus)
			) {
				return false;
			}
			if (mobileVetFilter === "ALL") return true;
			if (mobileVetFilter === "UNASSIGNED") {
				return item.veterinarianId === null;
			}
			return item.veterinarianId === mobileVetFilter;
		});
	}, [appointments, mobileVetFilter, showInactiveAppointments]);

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

	const monthYearHeading = useMemo(
		() => formatThaiShortMonthYearHeading(selectedDate),
		[selectedDate],
	);

	const monthCells = useMemo(() => {
		const rawCells = buildMonthGridCells(selectedDate);
		const trailingRow = rawCells.slice(35, 42);
		const visibleRawCells = trailingRow.every((cell) => !cell.isCurrentMonth)
			? rawCells.slice(0, 35)
			: rawCells;

		return visibleRawCells.map((cell) => {
			const dayClosures = getClinicClosuresForDate(cell.isoDate, closures);
			const dayAppointments = appointmentsByDate.get(cell.isoDate) ?? [];
			const dow = getIsoDayOfWeek(cell.isoDate);
			return {
				...cell,
				isToday: cell.isoDate === todayIso,
				isSelected: cell.isoDate === selectedDate,
				isWeekend: dow === 6 || dow === 7,
				hasClosure: dayClosures.length > 0,
				appointmentCount: dayAppointments.length,
				indicatorSegments: dayAppointments.slice(0, 4).map((apt) => ({
					appointmentId: apt.appointmentId,
					colorClass:
						APPOINTMENT_TYPE_VISUAL_MAP[apt.appointmentType].badgeDotClass,
				})),
			};
		});
	}, [appointmentsByDate, closures, selectedDate, todayIso]);

	const agendaHeading = useMemo(() => {
		if (selectedDate === todayIso) return "วันนี้";
		if (selectedDate === addDaysToIsoDate(todayIso, 1)) return "พรุ่งนี้";
		if (selectedDate === addDaysToIsoDate(todayIso, -1)) return "เมื่อวาน";
		return formatThaiShortDate(selectedDate);
	}, [selectedDate, todayIso]);

	const selectedDateClosure = useMemo(
		() => getClinicClosuresForDate(selectedDate, closures)[0] ?? null,
		[closures, selectedDate],
	);

	const dayMetrics = useMemo(() => {
		const list = appointmentsByDate.get(selectedDate) ?? [];
		const activeList = list.filter(
			(item) => !INACTIVE_BOOKING_STATUSES.has(item.bookingStatus),
		);
		const pendingConfirmCount = activeList.filter(
			(item) => item.bookingStatus === "PENDING_CONFIRMATION",
		).length;
		const checkedInOrServiceCount = activeList.filter(
			(item) =>
				item.bookingStatus === "CHECKED_IN" ||
				item.bookingStatus === "IN_SERVICE",
		).length;
		return {
			totalActive: activeList.length,
			pendingConfirmCount,
			checkedInOrServiceCount,
		};
	}, [appointmentsByDate, selectedDate]);

	const selectedDateAppointments = useMemo(() => {
		const list = appointmentsByDate.get(selectedDate) ?? [];
		return list.map((appointment) => ({
			appointment,
			typeMeta: APPOINTMENT_TYPE_VISUAL_MAP[appointment.appointmentType],
			typeLabel: getAppointmentTypeLabel(appointment.appointmentType),
			bookingMeta: getBookingStatusMeta(appointment.bookingStatus),
			vetShortName: getVetShortName(appointment.veterinarianId),
			startTimeLabel: formatThaiTimeOnly(appointment.scheduledStartAt),
		}));
	}, [appointmentsByDate, getVetShortName, selectedDate]);

	const selectedDateExceptions = useMemo(() => {
		return scheduleExceptions
			.filter((exc) => {
				if (exc.status !== "ACTIVE" || exc.exceptionDate !== selectedDate) {
					return false;
				}
				if (mobileVetFilter === "ALL") return true;
				if (mobileVetFilter === "UNASSIGNED") return false;
				return exc.veterinarianId === mobileVetFilter;
			})
			.map((exc) => ({
				scheduleExceptionId: exc.scheduleExceptionId,
				title: `${getVetShortName(exc.veterinarianId)} · ${getScheduleExceptionTypeLabel(exc.exceptionType)}`,
				timeRange: formatThaiTimeRangeFromIsos(exc.startAt, exc.endAt),
				reason: exc.reason,
			}));
	}, [getVetShortName, mobileVetFilter, scheduleExceptions, selectedDate]);

	const handlePreviousMonth = useCallback(() => {
		setSelectedDate(addMonthsToIsoDate(selectedDate, -1));
	}, [selectedDate, setSelectedDate]);

	const handleNextMonth = useCallback(() => {
		setSelectedDate(addMonthsToIsoDate(selectedDate, 1));
	}, [selectedDate, setSelectedDate]);

	const goToNextOpenDay = useCallback(() => {
		setSelectedDate(addDaysToIsoDate(selectedDate, 1));
	}, [selectedDate, setSelectedDate]);

	const handleCreateOnSelectedDate = useCallback(() => {
		openCreateBooking({
			appointmentDate: selectedDate,
			...(typeof mobileVetFilter === "number"
				? { veterinarianId: mobileVetFilter }
				: {}),
		});
	}, [mobileVetFilter, openCreateBooking, selectedDate]);

	return {
		weekdayHeaders: THAI_WEEKDAY_HEADERS,
		monthYearHeading,
		monthCells,
		selectedDate,
		isViewingToday: selectedDate === todayIso,
		vetFilterOptions,
		selectedVetValue,
		handleVetFilterChange,
		setSelectedDate,
		jumpToToday,
		handlePreviousMonth,
		handleNextMonth,
		agendaHeading,
		dayMetrics,
		selectedDateClosure,
		selectedDateAppointments,
		selectedDateExceptions,
		goToNextOpenDay,
		handleCreateOnSelectedDate,
		openDetailSheet,
	};
}
