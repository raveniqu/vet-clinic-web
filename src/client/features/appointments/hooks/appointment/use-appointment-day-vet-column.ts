import { useCallback, useMemo } from "react";
import { useAppointmentDayColumnContext } from "#/client/features/appointments/contexts/appointment/appointment-day-column.context";
import { useAppointmentFilterContext } from "#/client/features/appointments/contexts/appointment/appointment-filter.context";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import {
	buildTimeSlotMinutes,
	CALENDAR_END_MINUTE,
	CALENDAR_HOUR_HEIGHT_PX,
	CALENDAR_PX_PER_MINUTE,
	CALENDAR_START_MINUTE,
	layoutOverlappingEvents,
} from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import { getScheduleExceptionTypeLabel } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import {
	evaluateSlotAvailability,
	getClinicBusinessIntervalsForDate,
	getClinicClosuresForDate,
	getVetDutyIntervalsForDate,
	getVetExceptionsForDate,
	getVetLeavesForDate,
} from "#/client/shared/helpers/appointment-slot-availability.helper";
import {
	formatMinutesToHhMm,
	getBangkokMinuteOfDay,
} from "#/client/shared/helpers/bangkok-time.helper";

export interface ColumnOverlayZone {
	key: string;
	topPx: number;
	heightPx: number;
	label: string;
	subLabel?: string;
	kind: "UNAVAILABLE" | "LEAVE" | "EXCEPTION_BLOCK" | "EXTRA_OPEN";
	exceptionId?: number;
}

export function useAppointmentDayVetColumn() {
	const column = useAppointmentDayColumnContext();
	const { selectedDateParam } = useAppointmentsHeaderContext();
	const {
		appointments,
		businessHours,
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
	} = useAppointmentOverlayContext();

	const isAllVetsColumn = Boolean(column.isAllVetsColumn);

	const positionedEvents = useMemo(
		() => layoutOverlappingEvents(column.appointments),
		[column.appointments],
	);

	const overlayZones = useMemo<readonly ColumnOverlayZone[]>(() => {
		const zones: ColumnOverlayZone[] = [];

		const dayClosures = getClinicClosuresForDate(selectedDateParam, closures);
		if (showWeeklyHolidays && dayClosures.length > 0) {
			return [
				{
					key: `closure-${dayClosures[0]?.closureId}`,
					topPx: 0,
					heightPx:
						(CALENDAR_END_MINUTE - CALENDAR_START_MINUTE) *
						CALENDAR_PX_PER_MINUTE,
					label: dayClosures[0]?.closureName ?? "คลินิกปิดทำการ",
					kind: "UNAVAILABLE",
				},
			];
		}

		const businessIntervals = getClinicBusinessIntervalsForDate(
			selectedDateParam,
			businessHours,
		);

		if (showWeeklyHolidays) {
			let cursor = CALENDAR_START_MINUTE;
			for (const session of businessIntervals) {
				if (session.startMinute > cursor) {
					const endMin = Math.min(session.startMinute, CALENDAR_END_MINUTE);
					zones.push({
						key: `closed-before-${cursor}`,
						topPx: (cursor - CALENDAR_START_MINUTE) * CALENDAR_PX_PER_MINUTE,
						heightPx: (endMin - cursor) * CALENDAR_PX_PER_MINUTE,
						label:
							businessIntervals.length === 0
								? "วันหยุดประจำสัปดาห์คลินิก"
								: "นอกเวลาทำการคลินิก",
						kind: "UNAVAILABLE",
					});
				}
				cursor = Math.max(cursor, session.endMinute);
			}
			if (cursor < CALENDAR_END_MINUTE) {
				zones.push({
					key: `closed-after-${cursor}`,
					topPx: (cursor - CALENDAR_START_MINUTE) * CALENDAR_PX_PER_MINUTE,
					heightPx: (CALENDAR_END_MINUTE - cursor) * CALENDAR_PX_PER_MINUTE,
					label:
						businessIntervals.length === 0
							? "วันหยุดประจำสัปดาห์คลินิก"
							: "นอกเวลาทำการคลินิก",
					kind: "UNAVAILABLE",
				});
			}
		}

		if (showScheduleOverlays && column.veterinarianId !== null) {
			const duties = getVetDutyIntervalsForDate(
				column.veterinarianId,
				selectedDateParam,
				workSchedules,
			);
			for (const session of businessIntervals) {
				const sessionStart = Math.max(
					CALENDAR_START_MINUTE,
					session.startMinute,
				);
				const sessionEnd = Math.min(CALENDAR_END_MINUTE, session.endMinute);
				if (sessionEnd <= sessionStart) continue;

				let dutyCursor = sessionStart;
				for (const duty of duties) {
					if (duty.endMinute <= sessionStart) continue;
					if (duty.startMinute >= sessionEnd) break;

					if (duty.startMinute > dutyCursor) {
						const gapEnd = Math.min(duty.startMinute, sessionEnd);
						if (gapEnd > dutyCursor) {
							zones.push({
								key: `offduty-${dutyCursor}`,
								topPx:
									(dutyCursor - CALENDAR_START_MINUTE) * CALENDAR_PX_PER_MINUTE,
								heightPx: (gapEnd - dutyCursor) * CALENDAR_PX_PER_MINUTE,
								label: duties.length === 0 ? "ไม่ได้เข้าเวรวันนี้" : "นอกเวลาเวร",
								kind: "UNAVAILABLE",
							});
						}
					}
					dutyCursor = Math.max(dutyCursor, duty.endMinute);
				}

				if (dutyCursor < sessionEnd) {
					zones.push({
						key: `offduty-end-${dutyCursor}`,
						topPx:
							(dutyCursor - CALENDAR_START_MINUTE) * CALENDAR_PX_PER_MINUTE,
						heightPx: (sessionEnd - dutyCursor) * CALENDAR_PX_PER_MINUTE,
						label: duties.length === 0 ? "ไม่ได้เข้าเวรวันนี้" : "นอกเวลาเวร",
						kind: "UNAVAILABLE",
					});
				}
			}

			const leaves = getVetLeavesForDate(
				column.veterinarianId,
				selectedDateParam,
				approvedLeaves,
			);
			for (const leave of leaves) {
				const startMin = Math.max(
					CALENDAR_START_MINUTE,
					getBangkokMinuteOfDay(leave.startAt),
				);
				const endMin = Math.min(
					CALENDAR_END_MINUTE,
					getBangkokMinuteOfDay(leave.endAt),
				);
				if (endMin > startMin) {
					zones.push({
						key: `leave-${leave.leaveId}`,
						topPx: (startMin - CALENDAR_START_MINUTE) * CALENDAR_PX_PER_MINUTE,
						heightPx: (endMin - startMin) * CALENDAR_PX_PER_MINUTE,
						label: "ลางาน (อนุมัติแล้ว)",
						subLabel: leave.reason ?? undefined,
						kind: "LEAVE",
					});
				}
			}

			const exceptions = getVetExceptionsForDate(
				column.veterinarianId,
				selectedDateParam,
				scheduleExceptions,
			);
			for (const exc of exceptions) {
				const startMin = Math.max(
					CALENDAR_START_MINUTE,
					getBangkokMinuteOfDay(exc.startAt),
				);
				const endMin = Math.min(
					CALENDAR_END_MINUTE,
					getBangkokMinuteOfDay(exc.endAt),
				);
				if (endMin > startMin) {
					zones.push({
						key: `exc-${exc.scheduleExceptionId}`,
						topPx: (startMin - CALENDAR_START_MINUTE) * CALENDAR_PX_PER_MINUTE,
						heightPx: (endMin - startMin) * CALENDAR_PX_PER_MINUTE,
						label: getScheduleExceptionTypeLabel(exc.exceptionType),
						subLabel: exc.reason ?? undefined,
						kind:
							exc.exceptionType === "EXTRA_OPEN_SLOT"
								? "EXTRA_OPEN"
								: "EXCEPTION_BLOCK",
						exceptionId: exc.scheduleExceptionId,
					});
				}
			}
		}

		return zones;
	}, [
		approvedLeaves,
		businessHours,
		closures,
		column.veterinarianId,
		scheduleExceptions,
		selectedDateParam,
		showScheduleOverlays,
		showWeeklyHolidays,
		workSchedules,
	]);

	const clickableSlots = useMemo(() => {
		const targetVetId = isAllVetsColumn ? null : column.veterinarianId;
		return buildTimeSlotMinutes(
			CALENDAR_START_MINUTE,
			CALENDAR_END_MINUTE - 30,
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
			});

			let canBook = defaultEval.isAvailable;
			let surgeryBlockOnly = false;
			let unavailableReason: string | null = null;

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
				topPx: (startMinute - CALENDAR_START_MINUTE) * CALENDAR_PX_PER_MINUTE,
				heightPx: 30 * CALENDAR_PX_PER_MINUTE,
				canBook,
				surgeryBlockOnly,
				unavailableReason,
			};
		});
	}, [
		appointments,
		approvedLeaves,
		businessHours,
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

	return {
		column,
		isAllVetsColumn,
		hourHeightPx: CALENDAR_HOUR_HEIGHT_PX,
		positionedEvents,
		overlayZones,
		clickableSlots,
		isSlotPopoverOpen,
		handleSlotPopoverOpenChange,
		handleBookFromSlot,
	};
}
