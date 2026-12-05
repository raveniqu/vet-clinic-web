import { useCallback, useEffect, useMemo, useRef } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments/contexts/appointments-workspace.context";
import { useCalendarDndContext } from "#/client/features/appointments/contexts/calendar-dnd.context";
import {
	getClinicClosuresForDate,
	layoutOverlappingEvents,
} from "#/client/features/appointments/models/appointment-availability.helpers";
import { INACTIVE_BOOKING_STATUSES } from "#/client/features/appointments/models/appointments.model";
import {
	buildTimeSlotMinutes,
	buildWeekDates,
	CALENDAR_END_MINUTE,
	CALENDAR_HOUR_HEIGHT_PX,
	CALENDAR_PX_PER_MINUTE,
	CALENDAR_START_MINUTE,
	formatMinutesToHhMm,
	formatThaiWeekdayShort,
	getCalendarHourMarks,
} from "#/client/features/appointments/models/appointments-calendar.helpers";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";

export function useCalendarWeekView() {
	const {
		todayIso,
		selectedDate,
		setSelectedDate,
		setCalendarMode,
		visibleVetKeys,
		appointments,
		closures,
		showInactiveAppointments,
	} = useAppointmentsWorkspaceContext();
	const { openCreateBooking } = useAppointmentsOverlaysContext();
	const { activeDrag, registerDropColumn } = useCalendarDndContext();

	const weekDates = useMemo(() => buildWeekDates(selectedDate), [selectedDate]);
	const hourMarks = useMemo(() => getCalendarHourMarks(), []);
	const totalGridHeightPx =
		(CALENDAR_END_MINUTE - CALENDAR_START_MINUTE) * CALENDAR_PX_PER_MINUTE;

	const visibleVetSet = useMemo(
		() => new Set(visibleVetKeys),
		[visibleVetKeys],
	);

	const dayColumns = useMemo(() => {
		return weekDates.map((isoDate) => {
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

			return {
				columnId: `week:${isoDate}`,
				isoDate,
				weekdayShort: formatThaiWeekdayShort(isoDate),
				shortDateLabel: formatThaiShortDate(isoDate),
				dayNumber: Number(isoDate.slice(8, 10)),
				isToday: isoDate === todayIso,
				isSelected: isoDate === selectedDate,
				closure: dayClosures[0] ?? null,
				positionedEvents: layoutOverlappingEvents(dayApts),
			};
		});
	}, [
		appointments,
		closures,
		selectedDate,
		showInactiveAppointments,
		todayIso,
		visibleVetSet,
		weekDates,
	]);

	const columnRefs = useRef<Map<string, HTMLDivElement>>(new Map());
	const setColumnElement = useCallback(
		(columnId: string, element: HTMLDivElement | null) => {
			if (element) {
				columnRefs.current.set(columnId, element);
			} else {
				columnRefs.current.delete(columnId);
			}
		},
		[],
	);

	useEffect(() => {
		const unsubscribers: (() => void)[] = [];
		for (const col of dayColumns) {
			const el = columnRefs.current.get(col.columnId);
			if (!el) continue;
			unsubscribers.push(
				registerDropColumn({
					columnId: col.columnId,
					element: el,
					appointmentDate: col.isoDate,
					veterinarianId: null,
					keepSourceVeterinarian: true,
				}),
			);
		}
		return () => {
			for (const unsub of unsubscribers) {
				unsub();
			}
		};
	}, [dayColumns, registerDropColumn]);

	const clickableSlots = useMemo(
		() =>
			buildTimeSlotMinutes(
				CALENDAR_START_MINUTE,
				CALENDAR_END_MINUTE - 30,
				60,
			).map((startMinute) => ({
				startMinute,
				label: formatMinutesToHhMm(startMinute),
				topPx: (startMinute - CALENDAR_START_MINUTE) * CALENDAR_PX_PER_MINUTE,
				heightPx: 60 * CALENDAR_PX_PER_MINUTE,
			})),
		[],
	);

	const getDragPreviewForColumn = useCallback(
		(columnId: string) => {
			if (!activeDrag || activeDrag.targetColumnId !== columnId) return null;
			return {
				topPx:
					(activeDrag.target.startMinuteOfDay - CALENDAR_START_MINUTE) *
					CALENDAR_PX_PER_MINUTE,
				heightPx: Math.max(
					24,
					(activeDrag.target.endMinuteOfDay -
						activeDrag.target.startMinuteOfDay) *
						CALENDAR_PX_PER_MINUTE,
				),
				timeLabel: `${formatMinutesToHhMm(activeDrag.target.startMinuteOfDay)}–${formatMinutesToHhMm(activeDrag.target.endMinuteOfDay)}`,
				petName: activeDrag.appointment.petName,
				isAvailable: activeDrag.evaluation.isAvailable,
				conflictMessage:
					activeDrag.evaluation.hardConflicts[0]?.message ?? null,
			};
		},
		[activeDrag],
	);

	const jumpToDayView = useCallback(
		(isoDate: string) => {
			setSelectedDate(isoDate);
			setCalendarMode("day");
		},
		[setCalendarMode, setSelectedDate],
	);

	const bookSlotOnDate = useCallback(
		(isoDate: string, startMinute: number) => {
			const firstVet = visibleVetKeys.find((key) => typeof key === "number");
			openCreateBooking({
				appointmentDate: isoDate,
				startMinuteOfDay: startMinute,
				veterinarianId: typeof firstVet === "number" ? firstVet : null,
			});
		},
		[openCreateBooking, visibleVetKeys],
	);

	return {
		hourMarks,
		hourHeightPx: CALENDAR_HOUR_HEIGHT_PX,
		totalGridHeightPx,
		dayColumns,
		clickableSlots,
		setColumnElement,
		getDragPreviewForColumn,
		jumpToDayView,
		bookSlotOnDate,
	};
}
