import { useCallback, useEffect, useMemo, useRef } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { useCalendarDndContext } from "#/client/features/appointments-old/contexts/calendar-dnd.context";
import { layoutOverlappingEvents } from "#/client/features/appointments-old/models/appointment-availability.helpers";
import { INACTIVE_BOOKING_STATUSES } from "#/client/features/appointments-old/models/appointments.model";
import {
	buildTimeSlotMinutes,
	buildWeekDates,
	CALENDAR_END_MINUTE,
	CALENDAR_HOUR_HEIGHT_PX,
	CALENDAR_PX_PER_MINUTE,
	CALENDAR_START_MINUTE,
	formatThaiWeekdayShort,
	getCalendarHourMarks,
} from "#/client/features/appointments-old/models/appointments-calendar.helpers";
import {
	evaluateSlotAvailability,
	getClinicClosuresForDate,
} from "#/client/shared/helpers/appointment-slot-availability.helper";
import {
	formatMinutesToHhMm,
	getBangkokMinuteOfDay,
} from "#/client/shared/helpers/bangkok-time.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import { toast } from "#/client/shared/shadcn/components/ui/toast";

export function useCalendarWeekView() {
	const {
		todayIso,
		selectedDate,
		setSelectedDate,
		setCalendarMode,
		visibleVetKeys,
		appointments,
		businessHours,
		closures,
		workSchedules,
		approvedLeaves,
		scheduleExceptions,
		showInactiveAppointments,
	} = useAppointmentsWorkspaceContext();
	const { openCreateBooking } = useAppointmentsOverlaysContext();
	const { activeDrag, registerDropColumn } = useCalendarDndContext();

	const weekDates = useMemo(() => buildWeekDates(selectedDate), [selectedDate]);
	const timelineScrollRef = useRef<HTMLDivElement | null>(null);
	const lastWeekScrollRef = useRef<string | null>(null);

	useEffect(() => {
		const weekKey = weekDates[0] ?? selectedDate;
		if (lastWeekScrollRef.current === weekKey) return;
		const scrollEl = timelineScrollRef.current;
		if (!scrollEl) return;
		lastWeekScrollRef.current = weekKey;

		const liveMinute = getBangkokMinuteOfDay(new Date().toISOString());
		const includesToday = weekDates.includes(todayIso);
		const targetMinute =
			includesToday &&
			liveMinute >= CALENDAR_START_MINUTE &&
			liveMinute <= CALENDAR_END_MINUTE
				? Math.max(CALENDAR_START_MINUTE, liveMinute - 60)
				: 9 * 60;
		const targetTopPx = Math.max(
			0,
			(targetMinute - CALENDAR_START_MINUTE) * CALENDAR_PX_PER_MINUTE,
		);
		requestAnimationFrame(() => {
			scrollEl.scrollTo({ top: targetTopPx, behavior: "auto" });
		});
	}, [selectedDate, todayIso, weekDates]);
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
			const candidateVetIds = visibleVetKeys.filter(
				(key): key is number => typeof key === "number",
			);
			const availableVetId = candidateVetIds.find(
				(vetId) =>
					evaluateSlotAvailability({
						appointmentDate: isoDate,
						startMinuteOfDay: startMinute,
						endMinuteOfDay: startMinute + 30,
						veterinarianId: vetId,
						petId: null,
						appointmentType: "CONSULTATION",
						businessHours,
						closures,
						workSchedules,
						approvedLeaves,
						scheduleExceptions,
						appointments,
					}).isAvailable,
			);
			if (availableVetId !== undefined) {
				openCreateBooking({
					appointmentDate: isoDate,
					startMinuteOfDay: startMinute,
					veterinarianId: availableVetId,
				});
				return;
			}
			const unassignedEval = evaluateSlotAvailability({
				appointmentDate: isoDate,
				startMinuteOfDay: startMinute,
				endMinuteOfDay: startMinute + 30,
				veterinarianId: null,
				petId: null,
				appointmentType: "CONSULTATION",
				businessHours,
				closures,
				workSchedules,
				approvedLeaves,
				scheduleExceptions,
				appointments,
			});
			if (!unassignedEval.isAvailable) {
				toast.add({
					title: "ไม่สามารถจองช่วงเวลานี้ได้",
					description:
						unassignedEval.hardConflicts[0]?.message ??
						"ช่วงเวลาที่เลือกไม่พร้อมให้บริการ",
					type: "warning",
				});
				return;
			}
			if (candidateVetIds.length > 0) {
				toast.add({
					title: "ไม่มีสัตวแพทย์ว่างในช่วงเวลานี้",
					description:
						"สัตวแพทย์ที่แสดงอยู่ติดนัดหมายหรือช่วงบล็อกเวลาทั้งหมด กรุณาเลือกเวลาอื่น",
					type: "warning",
				});
				return;
			}
			openCreateBooking({
				appointmentDate: isoDate,
				startMinuteOfDay: startMinute,
				veterinarianId: null,
			});
		},
		[
			appointments,
			approvedLeaves,
			businessHours,
			closures,
			openCreateBooking,
			scheduleExceptions,
			visibleVetKeys,
			workSchedules,
		],
	);

	return {
		timelineScrollRef,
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
