import { useMemo } from "react";
import { useAppointmentFilterContext } from "#/client/features/appointments/contexts/appointment/appointment-filter.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { buildMonthGridCells } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import {
	getAppointmentTypeVisualMeta,
	INACTIVE_BOOKING_STATUSES,
} from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import {
	getClinicBusinessIntervalsForDate,
	getClinicClosuresForDate,
} from "#/client/shared/helpers/appointment-slot-availability.helper";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import type { AppointmentItemDto } from "#/shared/schemas/appointments/appointment-responses.schema";

const THAI_WEEKDAY_HEADERS = [
	"อา.",
	"จ.",
	"อ.",
	"พ.",
	"พฤ.",
	"ศ.",
	"ส.",
] as const;

export function useAppointmentMonthView() {
	const isMobile = useIsMobile();
	const { selectedDateParam, todayDate, setSelectedDate } =
		useAppointmentsHeaderContext();
	const { appointments, businessHours, closures } = useAppointmentsBoardData();
	const {
		visibleVetKeys,
		mobileVetFilter,
		showWeeklyHolidays,
		showInactiveAppointments,
	} = useAppointmentFilterContext();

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

			if (isMobile && mobileVetFilter !== "ALL") {
				if (mobileVetFilter === "UNASSIGNED") {
					return item.veterinarianId === null;
				}
				return item.veterinarianId === mobileVetFilter;
			}

			const vetKey =
				item.veterinarianId === null ? "UNASSIGNED" : item.veterinarianId;
			return visibleVetSet.has(vetKey);
		});
	}, [
		appointments,
		isMobile,
		mobileVetFilter,
		showInactiveAppointments,
		visibleVetSet,
	]);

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
		const rawCells = buildMonthGridCells(selectedDateParam);
		return rawCells.map((cell) => {
			const dayClosures = showWeeklyHolidays
				? getClinicClosuresForDate(cell.isoDate, closures)
				: [];
			const isWeeklyHoliday =
				showWeeklyHolidays &&
				businessHours !== undefined &&
				getClinicBusinessIntervalsForDate(cell.isoDate, businessHours)
					.length === 0;
			const dayAppointments = appointmentsByDate.get(cell.isoDate) ?? [];

			return {
				...cell,
				isToday: cell.isoDate === todayDate,
				isSelected: cell.isoDate === selectedDateParam,
				isWeeklyHoliday,
				closure: dayClosures[0] ?? null,
				appointments: dayAppointments,
				visiblePills: dayAppointments.slice(0, 3),
				mobileDots: dayAppointments.slice(0, 3).map((apt) => ({
					appointmentId: apt.appointmentId,
					dotClass: getAppointmentTypeVisualMeta(apt.appointmentType)
						.badgeDotClass,
				})),
				overflowCount: Math.max(0, dayAppointments.length - 3),
			};
		});
	}, [
		appointmentsByDate,
		businessHours,
		closures,
		selectedDateParam,
		showWeeklyHolidays,
		todayDate,
	]);

	return {
		weekdayHeaders: THAI_WEEKDAY_HEADERS,
		monthCells,
		setSelectedDate,
	};
}
