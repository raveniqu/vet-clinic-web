import { useCallback, useEffect, useMemo, useRef } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { useCalendarDndContext } from "#/client/features/appointments-old/contexts/calendar-dnd.context";
import { useCalendarVetColumnContext } from "#/client/features/appointments-old/contexts/calendar-vet-column.context";
import { layoutOverlappingEvents } from "#/client/features/appointments-old/models/appointment-availability.helpers";
import { getScheduleExceptionTypeLabel } from "#/client/features/appointments-old/models/appointment-transitions.helpers";
import {
	buildTimeSlotMinutes,
	CALENDAR_END_MINUTE,
	CALENDAR_PX_PER_MINUTE,
	CALENDAR_START_MINUTE,
} from "#/client/features/appointments-old/models/appointments-calendar.helpers";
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

export function useCalendarDayVetColumn() {
	const column = useCalendarVetColumnContext();
	const {
		selectedDate,
		appointments,
		businessHours,
		closures,
		workSchedules,
		approvedLeaves,
		scheduleExceptions,
		showScheduleOverlays,
	} = useAppointmentsWorkspaceContext();
	const {
		slotActionPopover,
		openSlotActionPopover,
		closeSlotActionPopover,
		openCreateBooking,
		openExceptionsSheet,
	} = useAppointmentsOverlaysContext();
	const { activeDrag, registerDropColumn } = useCalendarDndContext();

	const columnBodyRef = useRef<HTMLDivElement | null>(null);
	const isAllVetsColumn = Boolean(column.isAllVetsColumn);
	const columnId = useMemo(
		() =>
			`day:${selectedDate}:${isAllVetsColumn ? "ALL" : column.veterinarianId === null ? "UNASSIGNED" : column.veterinarianId}`,
		[column.veterinarianId, isAllVetsColumn, selectedDate],
	);

	useEffect(() => {
		const el = columnBodyRef.current;
		if (!el) return;
		return registerDropColumn({
			columnId,
			element: el,
			appointmentDate: selectedDate,
			veterinarianId: column.veterinarianId,
			keepSourceVeterinarian: isAllVetsColumn,
		});
	}, [
		column.veterinarianId,
		columnId,
		isAllVetsColumn,
		registerDropColumn,
		selectedDate,
	]);

	const positionedEvents = useMemo(
		() => layoutOverlappingEvents(column.appointments),
		[column.appointments],
	);

	const overlayZones = useMemo<readonly ColumnOverlayZone[]>(() => {
		if (!showScheduleOverlays) return [];
		const zones: ColumnOverlayZone[] = [];

		const dayClosures = getClinicClosuresForDate(selectedDate, closures);
		if (dayClosures.length > 0) {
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

		// Shade outside clinic business hours
		const businessIntervals = getClinicBusinessIntervalsForDate(
			selectedDate,
			businessHours,
		);
		let cursor = CALENDAR_START_MINUTE;
		for (const session of businessIntervals) {
			if (session.startMinute > cursor) {
				const endMin = Math.min(session.startMinute, CALENDAR_END_MINUTE);
				zones.push({
					key: `closed-before-${cursor}`,
					topPx: (cursor - CALENDAR_START_MINUTE) * CALENDAR_PX_PER_MINUTE,
					heightPx: (endMin - cursor) * CALENDAR_PX_PER_MINUTE,
					label: "นอกเวลาทำการคลินิก",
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
				label: "นอกเวลาทำการคลินิก",
				kind: "UNAVAILABLE",
			});
		}

		if (column.veterinarianId !== null) {
			// Vet off-duty shading (only within clinic open sessions so it never overlaps "นอกเวลาทำการคลินิก")
			const duties = getVetDutyIntervalsForDate(
				column.veterinarianId,
				selectedDate,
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

			// Approved leaves
			const leaves = getVetLeavesForDate(
				column.veterinarianId,
				selectedDate,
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

			// Schedule exceptions
			const exceptions = getVetExceptionsForDate(
				column.veterinarianId,
				selectedDate,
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
		selectedDate,
		showScheduleOverlays,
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
				appointmentDate: selectedDate,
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
						appointmentDate: selectedDate,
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
		selectedDate,
		workSchedules,
	]);

	const dragPreview = useMemo(() => {
		if (!activeDrag || activeDrag.targetColumnId !== columnId) return null;
		const topPx =
			(activeDrag.target.startMinuteOfDay - CALENDAR_START_MINUTE) *
			CALENDAR_PX_PER_MINUTE;
		const heightPx = Math.max(
			24,
			(activeDrag.target.endMinuteOfDay - activeDrag.target.startMinuteOfDay) *
				CALENDAR_PX_PER_MINUTE,
		);
		return {
			topPx,
			heightPx,
			timeLabel: `${formatMinutesToHhMm(activeDrag.target.startMinuteOfDay)}–${formatMinutesToHhMm(activeDrag.target.endMinuteOfDay)} น.`,
			petName: activeDrag.appointment.petName,
			isAvailable: activeDrag.evaluation.isAvailable,
			conflictMessage: activeDrag.evaluation.hardConflicts[0]?.message ?? null,
		};
	}, [activeDrag, columnId]);

	const isSlotPopoverOpen = useCallback(
		(startMinute: number) =>
			slotActionPopover !== null &&
			slotActionPopover.appointmentDate === selectedDate &&
			slotActionPopover.veterinarianId === column.veterinarianId &&
			slotActionPopover.startMinuteOfDay === startMinute,
		[column.veterinarianId, selectedDate, slotActionPopover],
	);

	const handleSlotPopoverOpenChange = useCallback(
		(startMinute: number, open: boolean) => {
			if (open) {
				openSlotActionPopover({
					appointmentDate: selectedDate,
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
			selectedDate,
		],
	);

	const handleBookFromSlot = useCallback(
		(startMinute: number, surgeryBlockOnly = false) => {
			openCreateBooking({
				appointmentDate: selectedDate,
				...(isAllVetsColumn ? {} : { veterinarianId: column.veterinarianId }),
				...(surgeryBlockOnly ? { appointmentType: "SURGERY" } : {}),
				startMinuteOfDay: startMinute,
			});
		},
		[column.veterinarianId, isAllVetsColumn, openCreateBooking, selectedDate],
	);

	const handleBlockFromSlot = useCallback(
		(startMinute: number) => {
			openExceptionsSheet({
				date: selectedDate,
				vetId: column.veterinarianId,
				startMinute,
			});
		},
		[column.veterinarianId, openExceptionsSheet, selectedDate],
	);

	const handleInspectException = useCallback(() => {
		openExceptionsSheet({
			date: selectedDate,
			vetId: column.veterinarianId,
		});
	}, [column.veterinarianId, openExceptionsSheet, selectedDate]);

	return {
		columnId,
		columnBodyRef,
		column,
		isAllVetsColumn,
		canBlockFromSlot: column.veterinarianId !== null && !isAllVetsColumn,
		positionedEvents,
		overlayZones,
		clickableSlots,
		dragPreview,
		isSlotPopoverOpen,
		handleSlotPopoverOpenChange,
		handleBookFromSlot,
		handleBlockFromSlot,
		handleInspectException,
	};
}
