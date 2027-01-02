import { useDroppable } from "@dnd-kit/core";
import { useCallback, useMemo } from "react";
import {
	formatDropPreviewRange,
	useAppointmentDndContext,
} from "#/client/features/appointments/contexts/appointment/appointment-dnd.context";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import { useAppointmentWeekColumnContext } from "#/client/features/appointments/contexts/appointment/appointment-week-column.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import {
	buildTimeSlotMinutes,
	CALENDAR_HOUR_HEIGHT_PX,
	CALENDAR_PX_PER_MINUTE,
} from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import { evaluateSlotAvailability } from "#/client/shared/helpers/appointment-slot-availability.helper";
import { formatMinutesToHhMm } from "#/client/shared/helpers/bangkok-time.helper";
import { toast } from "#/client/shared/shadcn/components/ui/toast";

export function useAppointmentWeekDayColumn() {
	const column = useAppointmentWeekColumnContext();
	const { setDateAndRange } = useAppointmentsHeaderContext();
	const {
		appointments,
		businessHours,
		calendarBounds,
		closures,
		scheduleExceptions,
	} = useAppointmentsBoardData();
	const { openCreateBooking, openScheduleExceptions } =
		useAppointmentOverlayContext();
	const { dropTargetPreview } = useAppointmentDndContext();

	const { setNodeRef: setDropColumnRef } = useDroppable({
		id: column.columnId,
		data: {
			kind: "week",
			appointmentDate: column.isoDate,
		},
	});

	const totalGridHeightPx =
		(calendarBounds.endMinute - calendarBounds.startMinute) *
		CALENDAR_PX_PER_MINUTE;

	const hourMarks = useMemo(() => {
		const hours: number[] = [];
		for (
			let m = calendarBounds.startMinute;
			m < calendarBounds.endMinute;
			m += 60
		) {
			hours.push(m);
		}
		return hours;
	}, [calendarBounds.endMinute, calendarBounds.startMinute]);

	const clickableSlots = useMemo(
		() =>
			buildTimeSlotMinutes(
				calendarBounds.startMinute,
				calendarBounds.endMinute - 60,
				60,
			).map((startMinute) => ({
				startMinute,
				label: formatMinutesToHhMm(startMinute),
				topPx:
					(startMinute - calendarBounds.startMinute) * CALENDAR_PX_PER_MINUTE,
				heightPx: 60 * CALENDAR_PX_PER_MINUTE,
			})),
		[calendarBounds.endMinute, calendarBounds.startMinute],
	);

	const jumpToDayView = useCallback(() => {
		setDateAndRange(column.isoDate, "day");
	}, [column.isoDate, setDateAndRange]);

	const bookSlotOnHour = useCallback(
		(startMinute: number) => {
			const slotEval = evaluateSlotAvailability({
				appointmentDate: column.isoDate,
				startMinuteOfDay: startMinute,
				endMinuteOfDay: startMinute + 30,
				petId: null,
				appointmentType: "CONSULTATION",
				businessHours,
				closures,
				scheduleExceptions,
				appointments,
			});

			if (!slotEval.isAvailable) {
				toast.add({
					title: "ไม่สามารถจองช่วงเวลานี้ได้",
					description:
						slotEval.hardConflicts[0]?.message ?? "ช่วงเวลาที่เลือกไม่พร้อมให้บริการ",
					type: "warning",
				});
				return;
			}

			openCreateBooking({
				appointmentDate: column.isoDate,
				startMinuteOfDay: startMinute,
			});
		},
		[
			appointments,
			businessHours,
			closures,
			column.isoDate,
			openCreateBooking,
			scheduleExceptions,
		],
	);

	const dropPreviewBox = useMemo(() => {
		if (!dropTargetPreview || dropTargetPreview.columnId !== column.columnId) {
			return null;
		}
		return {
			topPx:
				(dropTargetPreview.startMinute - calendarBounds.startMinute) *
				CALENDAR_PX_PER_MINUTE,
			heightPx: Math.max(
				28,
				(dropTargetPreview.endMinute - dropTargetPreview.startMinute) *
					CALENDAR_PX_PER_MINUTE,
			),
			isValid: dropTargetPreview.isValid,
			label: dropTargetPreview.isValid
				? formatDropPreviewRange(
						dropTargetPreview.startMinute,
						dropTargetPreview.endMinute,
					)
				: (dropTargetPreview.reason ?? "ไม่สามารถวางช่วงนี้ได้"),
		};
	}, [calendarBounds.startMinute, column.columnId, dropTargetPreview]);

	const handleOpenExceptionOverlay = useCallback(
		(exceptionId: number) => {
			openScheduleExceptions({
				tab: "list",
				highlightExceptionId: exceptionId,
				initialDateScope: "all",
			});
		},
		[openScheduleExceptions],
	);

	return {
		column,
		setDropColumnRef,
		dropPreviewBox,
		hourHeightPx: CALENDAR_HOUR_HEIGHT_PX,
		totalGridHeightPx,
		hourMarks,
		clickableSlots,
		jumpToDayView,
		bookSlotOnHour,
		handleOpenExceptionOverlay,
	};
}
