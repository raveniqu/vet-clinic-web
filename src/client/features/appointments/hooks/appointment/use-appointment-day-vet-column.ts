import { useCallback, useEffect, useMemo, useRef } from "react";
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

export function useAppointmentDayVetColumn() {
	const column = useAppointmentDayColumnContext();
	const { selectedDateParam } = useAppointmentsHeaderContext();
	const {
		appointments,
		businessHours,
		calendarBounds,
		closures,
		workSchedules,
		approvedLeaves,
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
	const { dropTargetPreview, registerDropColumn } = useAppointmentDndContext();

	const isAllVetsColumn = Boolean(column.isAllVetsColumn);
	const dropColumnId = isAllVetsColumn
		? "day-all"
		: `day-vet-${column.veterinarianId ?? "unassigned"}`;
	const dropColumnRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		registerDropColumn(dropColumnId, dropColumnRef.current, {
			kind: "day",
			appointmentDate: selectedDateParam,
			veterinarianId: column.veterinarianId,
			isAllVetsColumn,
		});
		return () => {
			registerDropColumn(dropColumnId, null, {
				kind: "day",
				appointmentDate: selectedDateParam,
				veterinarianId: column.veterinarianId,
				isAllVetsColumn,
			});
		};
	}, [
		column.veterinarianId,
		dropColumnId,
		isAllVetsColumn,
		registerDropColumn,
		selectedDateParam,
	]);

	const positionedEvents = useMemo(
		() => layoutOverlappingEvents(column.appointments),
		[column.appointments],
	);

	const overlayZones = useMemo(
		() =>
			buildScheduleOverlayZones({
				isoDate: selectedDateParam,
				veterinarianId: column.veterinarianId,
				businessHours,
				calendarBounds,
				closures,
				workSchedules,
				approvedLeaves,
				scheduleExceptions,
				showBusinessHoursOverlay: showWeeklyHolidays,
				showVetScheduleOverlays: showScheduleOverlays,
			}),
		[
			approvedLeaves,
			businessHours,
			calendarBounds,
			closures,
			column.veterinarianId,
			scheduleExceptions,
			selectedDateParam,
			showScheduleOverlays,
			showWeeklyHolidays,
			workSchedules,
		],
	);

	const clickableSlots = useMemo(() => {
		const targetVetId = isAllVetsColumn ? null : column.veterinarianId;
		const precomputed = prepareSlotDayContext({
			appointmentDate: selectedDateParam,
			veterinarianId: targetVetId,
			businessHours,
			closures,
			workSchedules,
			approvedLeaves,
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
				veterinarianId: targetVetId,
				petId: null,
				appointmentType: "CONSULTATION",
				businessHours,
				closures,
				workSchedules,
				approvedLeaves,
				scheduleExceptions,
				appointments,
				precomputed,
			});

			let canBook = defaultEval.isAvailable;
			let surgeryBlockOnly = false;
			let unavailableReason: string | null = null;

			const isOffDutySlot =
				targetVetId !== null &&
				!defaultEval.isAvailable &&
				defaultEval.hardConflicts.every(
					(conflict) => conflict.code === "VET_NOT_ON_DUTY",
				);
			const canManageException =
				isOffDutySlot ||
				!defaultEval.hardConflicts.some(
					(conflict) =>
						conflict.code === "CLINIC_CLOSED" ||
						conflict.code === "OUTSIDE_BUSINESS_HOURS" ||
						conflict.code === "VET_ON_LEAVE",
				);

			if (!defaultEval.isAvailable) {
				const onlyExceptionBlock = defaultEval.hardConflicts.every(
					(conflict) => conflict.code === "VET_EXCEPTION_BLOCK",
				);
				if (onlyExceptionBlock && targetVetId !== null) {
					const surgeryEval = evaluateSlotAvailability({
						appointmentDate: selectedDateParam,
						startMinuteOfDay: startMinute,
						endMinuteOfDay: startMinute + 30,
						veterinarianId: targetVetId,
						petId: null,
						appointmentType: "SURGERY",
						businessHours,
						closures,
						workSchedules,
						approvedLeaves,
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
				isOffDutySlot,
				canManageException,
				unavailableReason,
			};
		});
	}, [
		appointments,
		approvedLeaves,
		businessHours,
		calendarBounds.endMinute,
		calendarBounds.startMinute,
		closures,
		column.veterinarianId,
		isAllVetsColumn,
		scheduleExceptions,
		selectedDateParam,
		workSchedules,
	]);

	const isSlotPopoverOpen = useCallback(
		(startMinute: number) =>
			slotActionPopover !== null &&
			slotActionPopover.appointmentDate === selectedDateParam &&
			slotActionPopover.veterinarianId === column.veterinarianId &&
			slotActionPopover.startMinuteOfDay === startMinute,
		[column.veterinarianId, selectedDateParam, slotActionPopover],
	);

	const handleSlotPopoverOpenChange = useCallback(
		(startMinute: number, open: boolean) => {
			if (open) {
				openSlotActionPopover({
					appointmentDate: selectedDateParam,
					veterinarianId: column.veterinarianId,
					startMinuteOfDay: startMinute,
				});
			} else {
				closeSlotActionPopover();
			}
		},
		[
			closeSlotActionPopover,
			column.veterinarianId,
			openSlotActionPopover,
			selectedDateParam,
		],
	);

	const handleBookFromSlot = useCallback(
		(startMinute: number, surgeryBlockOnly = false) => {
			openCreateBooking({
				appointmentDate: selectedDateParam,
				...(isAllVetsColumn ? {} : { veterinarianId: column.veterinarianId }),
				...(surgeryBlockOnly ? { appointmentType: "SURGERY" } : {}),
				startMinuteOfDay: startMinute,
			});
		},
		[
			column.veterinarianId,
			isAllVetsColumn,
			openCreateBooking,
			selectedDateParam,
		],
	);

	const handleManageExceptionFromSlot = useCallback(
		(startMinute: number, isOffDutySlot = false) => {
			openScheduleExceptions({
				tab: "create",
				prefillDate: selectedDateParam,
				...(isAllVetsColumn ? {} : { prefillVetId: column.veterinarianId }),
				prefillStartMinute: startMinute,
				prefillEndMinute: Math.min(calendarBounds.endMinute, startMinute + 60),
				prefillIntent: isOffDutySlot ? "EXTRA_OPEN" : "BLOCK",
				prefillExceptionType: isOffDutySlot
					? "EXTRA_OPEN_SLOT"
					: "SURGERY_BLOCK",
			});
		},
		[
			calendarBounds.endMinute,
			column.veterinarianId,
			isAllVetsColumn,
			openScheduleExceptions,
			selectedDateParam,
		],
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
		if (!dropTargetPreview || dropTargetPreview.columnId !== dropColumnId) {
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
	}, [calendarBounds.startMinute, dropColumnId, dropTargetPreview]);

	const toggleColumnCollapse = useCallback(() => {
		column.onToggleCollapse?.();
	}, [column]);

	return {
		column,
		isAllVetsColumn,
		isCollapsible: Boolean(column.isCollapsible),
		isCollapsed: Boolean(column.isCollapsed),
		toggleColumnCollapse,
		dropColumnRef,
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
