import { getScheduleExceptionTypeLabel } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import {
	getClinicBusinessIntervalsForDate,
	getClinicClosuresForDate,
	getVetDutyIntervalsForDate,
	getVetExceptionsForDate,
	getVetLeavesForDate,
} from "#/client/shared/helpers/appointment-slot-availability.helper";
import {
	addDaysToIsoDate,
	getBangkokMinuteOfDay,
	getIsoDayOfWeek,
	parseIsoDateToUtcNoon,
} from "#/client/shared/helpers/bangkok-time.helper";
import type {
	AppointmentItemDto,
	VeterinarianScheduleExceptionDto,
} from "#/shared/schemas/appointments/appointment-responses.schema";
import type {
	ClinicBusinessHourDto,
	ClinicClosureDto,
} from "#/shared/schemas/core/core-responses.schema";
import type {
	VetApprovedLeaveDto,
	VetWorkScheduleDto,
} from "#/shared/schemas/employees/employee-responses.schema";

export const CALENDAR_START_HOUR = 8;
export const CALENDAR_END_HOUR = 21;
export const CALENDAR_START_MINUTE = CALENDAR_START_HOUR * 60;
export const CALENDAR_END_MINUTE = CALENDAR_END_HOUR * 60;
export const CALENDAR_SLOT_STEP_MINUTES = 15;
export const CALENDAR_HOUR_HEIGHT_PX = 32 * 4;
export const CALENDAR_PX_PER_MINUTE = CALENDAR_HOUR_HEIGHT_PX / 60;

const THAI_TIME_FORMATTER = new Intl.DateTimeFormat("th-TH", {
	hour: "2-digit",
	minute: "2-digit",
	hour12: false,
	timeZone: "Asia/Bangkok",
});

const THAI_WEEKDAY_SHORT_FORMATTER = new Intl.DateTimeFormat("th-TH", {
	weekday: "short",
	timeZone: "Asia/Bangkok",
});

export interface PositionedCalendarEvent {
	appointment: AppointmentItemDto;
	startMinute: number;
	endMinute: number;
	columnIndex: number;
	columnCount: number;
}

export interface ColumnOverlayZone {
	key: string;
	topPx: number;
	heightPx: number;
	label: string;
	subLabel?: string;
	kind: "UNAVAILABLE" | "LEAVE" | "EXCEPTION_BLOCK" | "EXTRA_OPEN";
	exceptionId?: number;
}

export interface MonthCalendarCell {
	isoDate: string;
	dayOfMonth: number;
	isCurrentMonth: boolean;
}

export function getCalendarHourMarks(): readonly number[] {
	const hours: number[] = [];
	for (let hour = CALENDAR_START_HOUR; hour <= CALENDAR_END_HOUR; hour++) {
		hours.push(hour);
	}
	return hours;
}

export function buildTimeSlotMinutes(
	startMinute = CALENDAR_START_MINUTE,
	endMinute = CALENDAR_END_MINUTE - 15,
	step = CALENDAR_SLOT_STEP_MINUTES,
): readonly number[] {
	const slots: number[] = [];
	for (let m = startMinute; m <= endMinute; m += step) {
		slots.push(m);
	}
	return slots;
}

export function buildWeekDates(anchorIsoDate: string): readonly string[] {
	const dow = getIsoDayOfWeek(anchorIsoDate);
	const sundayIso = addDaysToIsoDate(anchorIsoDate, -(dow % 7));
	return Array.from({ length: 7 }, (_, idx) =>
		addDaysToIsoDate(sundayIso, idx),
	);
}

export function buildMonthGridCells(
	anchorIsoDate: string,
): readonly MonthCalendarCell[] {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(anchorIsoDate.trim());
	const year = match ? Number(match[1]) : 2026;
	const month = match ? Number(match[2]) : 12;
	const monthPrefix = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}`;
	const firstOfMonth = `${monthPrefix}-01`;
	const firstDow = getIsoDayOfWeek(firstOfMonth);
	const gridStartIso = addDaysToIsoDate(firstOfMonth, -(firstDow % 7));

	return Array.from({ length: 42 }, (_, idx) => {
		const isoDate = addDaysToIsoDate(gridStartIso, idx);
		return {
			isoDate,
			dayOfMonth: Number(isoDate.slice(8, 10)),
			isCurrentMonth: isoDate.startsWith(monthPrefix),
		};
	});
}

export function formatThaiWeekdayShort(isoDate: string): string {
	return THAI_WEEKDAY_SHORT_FORMATTER.format(parseIsoDateToUtcNoon(isoDate));
}

export function formatThaiTimeRangeFromIsos(
	startIso: string,
	endIso: string,
): string {
	const start = new Date(startIso);
	const end = new Date(endIso);
	if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "—";
	return `${THAI_TIME_FORMATTER.format(start)}–${THAI_TIME_FORMATTER.format(end)} น.`;
}

export function buildScheduleOverlayZones(params: {
	isoDate: string;
	veterinarianId: number | null;
	businessHours: readonly ClinicBusinessHourDto[];
	closures: readonly ClinicClosureDto[];
	workSchedules: readonly VetWorkScheduleDto[];
	approvedLeaves: readonly VetApprovedLeaveDto[];
	scheduleExceptions: readonly VeterinarianScheduleExceptionDto[];
	showBusinessHoursOverlay: boolean;
	showVetScheduleOverlays: boolean;
}): readonly ColumnOverlayZone[] {
	const zones: ColumnOverlayZone[] = [];

	const dayClosures = getClinicClosuresForDate(params.isoDate, params.closures);
	if (params.showBusinessHoursOverlay && dayClosures.length > 0) {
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
		params.isoDate,
		params.businessHours,
	);

	if (params.showBusinessHoursOverlay) {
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

	if (params.showVetScheduleOverlays && params.veterinarianId !== null) {
		const duties = getVetDutyIntervalsForDate(
			params.veterinarianId,
			params.isoDate,
			params.workSchedules,
		);
		for (const session of businessIntervals) {
			const sessionStart = Math.max(CALENDAR_START_MINUTE, session.startMinute);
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
					topPx: (dutyCursor - CALENDAR_START_MINUTE) * CALENDAR_PX_PER_MINUTE,
					heightPx: (sessionEnd - dutyCursor) * CALENDAR_PX_PER_MINUTE,
					label: duties.length === 0 ? "ไม่ได้เข้าเวรวันนี้" : "นอกเวลาเวร",
					kind: "UNAVAILABLE",
				});
			}
		}

		const leaves = getVetLeavesForDate(
			params.veterinarianId,
			params.isoDate,
			params.approvedLeaves,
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
			params.veterinarianId,
			params.isoDate,
			params.scheduleExceptions,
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
}

/**
 * Computes side-by-side column geometry for overlapping appointments in the same column.
 */
export function layoutOverlappingEvents(
	events: readonly AppointmentItemDto[],
): readonly PositionedCalendarEvent[] {
	if (events.length === 0) return [];

	const sorted = [...events]
		.map((appointment) => ({
			appointment,
			startMinute: getBangkokMinuteOfDay(appointment.scheduledStartAt),
			endMinute: Math.max(
				getBangkokMinuteOfDay(appointment.scheduledStartAt) + 15,
				getBangkokMinuteOfDay(appointment.scheduledEndAt),
			),
		}))
		.sort((a, b) =>
			a.startMinute !== b.startMinute
				? a.startMinute - b.startMinute
				: b.endMinute - a.endMinute,
		);

	const clusters: (typeof sorted)[] = [];
	let currentCluster: typeof sorted = [];
	let clusterEndMinute = -1;

	for (const item of sorted) {
		if (currentCluster.length === 0 || item.startMinute < clusterEndMinute) {
			currentCluster.push(item);
			clusterEndMinute = Math.max(clusterEndMinute, item.endMinute);
		} else {
			clusters.push(currentCluster);
			currentCluster = [item];
			clusterEndMinute = item.endMinute;
		}
	}
	if (currentCluster.length > 0) {
		clusters.push(currentCluster);
	}

	const positioned: PositionedCalendarEvent[] = [];

	for (const cluster of clusters) {
		const columnEndTimes: number[] = [];
		const assigned: {
			item: (typeof sorted)[number];
			colIndex: number;
		}[] = [];

		for (const item of cluster) {
			let placedColumn = -1;
			for (let colIdx = 0; colIdx < columnEndTimes.length; colIdx++) {
				if ((columnEndTimes[colIdx] ?? 0) <= item.startMinute) {
					placedColumn = colIdx;
					columnEndTimes[colIdx] = item.endMinute;
					break;
				}
			}
			if (placedColumn === -1) {
				placedColumn = columnEndTimes.length;
				columnEndTimes.push(item.endMinute);
			}
			assigned.push({ item, colIndex: placedColumn });
		}

		const columnCount = Math.max(1, columnEndTimes.length);
		for (const entry of assigned) {
			positioned.push({
				appointment: entry.item.appointment,
				startMinute: entry.item.startMinute,
				endMinute: entry.item.endMinute,
				columnIndex: entry.colIndex,
				columnCount,
			});
		}
	}

	return positioned;
}
