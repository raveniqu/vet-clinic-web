import { useDroppable } from "@dnd-kit/core";
import { useCallback, useMemo } from "react";
import { useAppointmentDayColumnContext } from "#/client/features/appointments/contexts/appointment/appointment-day-column.context";
import {
	formatDropPreviewRange,
	useAppointmentDndContext,
} from "#/client/features/appointments/contexts/appointment/appointment-dnd.context";
import { useAppointmentFilterContext } from "#/client/features/appointments/contexts/appointment/appointment-filter.context";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import {
	buildScheduleOverlayZones,
	buildTimeSlotMinutes,
	CALENDAR_HOUR_HEIGHT_PX,
	CALENDAR_PX_PER_MINUTE,
	layoutOverlappingEvents,
} from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import {
	evaluateSlotAvailability,
	prepareSlotDayContext,
} from "#/client/shared/helpers/appointment-slot-availability.helper";
import { formatMinutesToHhMm } from "#/client/shared/helpers/bangkok-time.helper";

const CLINIC_DAY_DROP_COLUMN_ID = "day-clinic";

export function useAppointmentDayClinicColumn() {
	const column = useAppointmentDayColumnContext();
	const { selectedDateParam } = useAppointmentsHeaderContext();
	const {
		appointments,
		businessHours,
		calendarBounds,
		closures,
		scheduleExceptions,
	} = useAppointmentsBoardData();
	const { showWeeklyHolidays, showScheduleOverlays } =
		useAppointmentFilterContext();
	const {
		slotActionPopover,
		openSlotActionPopover,
		closeSlotActionPopover,
		openCreateBooking,
		openScheduleExceptions,
	} = useAppointmentOverlayContext();
	const { dropTargetPreview } = useAppointmentDndContext();

	const { setNodeRef: setDropColumnRef } = useDroppable({
		id: CLINIC_DAY_DROP_COLUMN_ID,
		data: {
			kind: "day",
			appointmentDate: selectedDateParam,
		},
	});

	const positionedEvents = useMemo(
		() => layoutOverlappingEvents(column.appointments),
		[column.appointments],
	);

	const overlayZones = useMemo(
		() =>
			buildScheduleOverlayZones({
				isoDate: selectedDateParam,
				businessHours,
				calendarBounds,
				closures,
				scheduleExceptions,
				showBusinessHoursOverlay: showWeeklyHolidays,
				showExceptionOverlays: showScheduleOverlays,
			}),
		[
			businessHours,
			calendarBounds,
			closures,
			scheduleExceptions,
			selectedDateParam,
			showScheduleOverlays,
			showWeeklyHolidays,
		],
	);

	const clickableSlots = useMemo(() => {
		const precomputed = prepareSlotDayContext({
			appointmentDate: selectedDateParam,
			businessHours,
			closures,
			scheduleExceptions,
			appointments,
		});
		return buildTimeSlotMinutes(
			calendarBounds.startMinute,
			calendarBounds.endMinute - 30,
			30,
		).map((startMinute) => {
			const defaultEval = evaluateSlotAvailability({
				appointmentDate: selectedDateParam,
				startMinuteOfDay: startMinute,
				endMinuteOfDay: startMinute + 30,
				petId: null,
				appointmentType: "CONSULTATION",
				businessHours,
				closures,
				scheduleExceptions,
				appointments,
				precomputed,
			});

			let canBook = defaultEval.isAvailable;
			let surgeryBlockOnly = false;
			let unavailableReason: string | null = null;

			const canManageException = !defaultEval.hardConflicts.some(
				(conflict) =>
					conflict.code === "CLINIC_CLOSED" ||
					conflict.code === "OUTSIDE_BUSINESS_HOURS",
			);

			if (!defaultEval.isAvailable) {
				const onlyExceptionBlock = defaultEval.hardConflicts.every(
					(conflict) => conflict.code === "EXCEPTION_BLOCK",
				);
				if (onlyExceptionBlock) {
					const surgeryEval = evaluateSlotAvailability({
						appointmentDate: selectedDateParam,
						startMinuteOfDay: startMinute,
						endMinuteOfDay: startMinute + 30,
						petId: null,
						appointmentType: "SURGERY",
						businessHours,
						closures,
						scheduleExceptions,
						appointments,
						precomputed,
					});
					if (surgeryEval.isAvailable) {
						canBook = true;
						surgeryBlockOnly = true;
					}
				}
				if (!canBook) {
					unavailableReason =
						defaultEval.hardConflicts[0]?.message ?? "ช่วงเวลานี้ไม่ว่าง";
				}
			}

			return {
				startMinute,
				label: formatMinutesToHhMm(startMinute),
				topPx:
					(startMinute - calendarBounds.startMinute) * CALENDAR_PX_PER_MINUTE,
				heightPx: 30 * CALENDAR_PX_PER_MINUTE,
				canBook,
				surgeryBlockOnly,
				canManageException,
				unavailableReason,
			};
		});
	}, [
		appointments,
		businessHours,
		calendarBounds.endMinute,
		calendarBounds.startMinute,
		closures,
		scheduleExceptions,
		selectedDateParam,
	]);

	const isSlotPopoverOpen = useCallback(
		(startMinute: number) =>
			slotActionPopover !== null &&
			slotActionPopover.appointmentDate === selectedDateParam &&
			slotActionPopover.startMinuteOfDay === startMinute,
		[selectedDateParam, slotActionPopover],
	);

	const handleSlotPopoverOpenChange = useCallback(
		(startMinute: number, open: boolean) => {
			if (open) {
				openSlotActionPopover({
					appointmentDate: selectedDateParam,
					startMinuteOfDay: startMinute,
				});
			} else {
				closeSlotActionPopover();
			}
		},
		[closeSlotActionPopover, openSlotActionPopover, selectedDateParam],
	);

	const handleBookFromSlot = useCallback(
		(startMinute: number, surgeryBlockOnly = false) => {
			openCreateBooking({
				appointmentDate: selectedDateParam,
				...(surgeryBlockOnly ? { appointmentType: "SURGERY" } : {}),
				startMinuteOfDay: startMinute,
			});
		},
		[openCreateBooking, selectedDateParam],
	);

	const handleManageExceptionFromSlot = useCallback(
		(startMinute: number) => {
			openScheduleExceptions({
				tab: "create",
				prefillDate: selectedDateParam,
				prefillStartMinute: startMinute,
				prefillEndMinute: Math.min(calendarBounds.endMinute, startMinute + 60),
				prefillIntent: "BLOCK",
				prefillExceptionType: "SURGERY_BLOCK",
			});
		},
		[calendarBounds.endMinute, openScheduleExceptions, selectedDateParam],
	);

	const handleOpenExceptionOverlay = useCallback(
		(exceptionId: number) => {
			openScheduleExceptions({
				tab: "list",
				highlightExceptionId: exceptionId,
				initialDateScope: "selectedDate",
			});
		},
		[openScheduleExceptions],
	);

	const dropPreviewBox = useMemo(() => {
		if (
			!dropTargetPreview ||
			dropTargetPreview.columnId !== CLINIC_DAY_DROP_COLUMN_ID
		) {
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
	}, [calendarBounds.startMinute, dropTargetPreview]);

	return {
		column,
		setDropColumnRef,
		dropPreviewBox,
		hourHeightPx: CALENDAR_HOUR_HEIGHT_PX,
		positionedEvents,
		overlayZones,
		clickableSlots,
		isSlotPopoverOpen,
		handleSlotPopoverOpenChange,
		handleBookFromSlot,
		handleManageExceptionFromSlot,
		handleOpenExceptionOverlay,
	};
}
