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
	parseHhMmToMinutes,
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

export interface CalendarBounds {
	readonly startHour: number;
	readonly endHour: number;
	readonly startMinute: number;
	readonly endMinute: number;
}

export const DEFAULT_CALENDAR_BOUNDS: CalendarBounds = {
	startHour: CALENDAR_START_HOUR,
	endHour: CALENDAR_END_HOUR,
	startMinute: CALENDAR_START_MINUTE,
	endMinute: CALENDAR_END_MINUTE,
};

/**
 * Fits calendar grid bounds to real open clinic business hours (fallback 08:00–21:00
 * when unavailable or all 7 days are closed), then expands to cover any existing
 * appointments or EXTRA_OPEN_SLOT exceptions outside those hours.
 */
export function resolveCalendarBounds(params: {
	businessHours?: readonly ClinicBusinessHourDto[];
	appointments?: readonly AppointmentItemDto[];
	scheduleExceptions?: readonly VeterinarianScheduleExceptionDto[];
}): CalendarBounds {
	const openRows = params.businessHours?.filter((item) => item.isOpen) ?? [];

	let startMinute = CALENDAR_START_MINUTE;
	let endMinute = CALENDAR_END_MINUTE;

	if (openRows.length > 0) {
		let minOpen = Number.POSITIVE_INFINITY;
		let maxClose = Number.NEGATIVE_INFINITY;
		for (const row of openRows) {
			const openMin = parseHhMmToMinutes(row.openTime);
			const closeMin = parseHhMmToMinutes(row.closeTime);
			if (closeMin > openMin) {
				minOpen = Math.min(minOpen, openMin);
				maxClose = Math.max(maxClose, closeMin);
			}
		}
		if (Number.isFinite(minOpen) && Number.isFinite(maxClose)) {
			startMinute = minOpen;
			endMinute = maxClose;
		}
	}

	for (const apt of params.appointments ?? []) {
		const aptStart = getBangkokMinuteOfDay(apt.scheduledStartAt);
		const aptEnd = Math.max(
			aptStart + 15,
			getBangkokMinuteOfDay(apt.scheduledEndAt),
		);
		startMinute = Math.min(startMinute, aptStart);
		endMinute = Math.max(endMinute, aptEnd);
	}

	for (const exc of params.scheduleExceptions ?? []) {
		if (exc.status !== "ACTIVE" || exc.exceptionType !== "EXTRA_OPEN_SLOT") {
			continue;
		}
		const excStart = getBangkokMinuteOfDay(exc.startAt);
		const excEnd = getBangkokMinuteOfDay(exc.endAt);
		if (excEnd > excStart) {
			startMinute = Math.min(startMinute, excStart);
			endMinute = Math.max(endMinute, excEnd);
		}
	}

	const startHour = Math.max(0, Math.min(23, Math.floor(startMinute / 60)));
	const endHour = Math.max(
		startHour + 1,
		Math.min(24, Math.ceil(endMinute / 60)),
	);

	return {
		startHour,
		endHour,
		startMinute: startHour * 60,
		endMinute: endHour * 60,
	};
}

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

export function getCalendarHourMarks(
	bounds: CalendarBounds = DEFAULT_CALENDAR_BOUNDS,
): readonly number[] {
	const hours: number[] = [];
	for (let hour = bounds.startHour; hour <= bounds.endHour; hour++) {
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
	businessHours: readonly ClinicBusinessHourDto[] | undefined;
	calendarBounds?: CalendarBounds;
	closures: readonly ClinicClosureDto[];
	workSchedules: readonly VetWorkScheduleDto[];
	approvedLeaves: readonly VetApprovedLeaveDto[];
	scheduleExceptions: readonly VeterinarianScheduleExceptionDto[];
	showBusinessHoursOverlay: boolean;
	showVetScheduleOverlays: boolean;
}): readonly ColumnOverlayZone[] {
	const zones: ColumnOverlayZone[] = [];
	const bounds = params.calendarBounds ?? DEFAULT_CALENDAR_BOUNDS;
	const gridStart = bounds.startMinute;
	const gridEnd = bounds.endMinute;

	const dayClosures = getClinicClosuresForDate(params.isoDate, params.closures);
	if (params.showBusinessHoursOverlay && dayClosures.length > 0) {
		return [
			{
				key: `closure-${dayClosures[0]?.closureId}`,
				topPx: 0,
				heightPx: (gridEnd - gridStart) * CALENDAR_PX_PER_MINUTE,
				label: dayClosures[0]?.closureName ?? "คลินิกปิดทำการ",
				kind: "UNAVAILABLE",
			},
		];
	}

	const hasBusinessHours = params.businessHours !== undefined;
	const businessIntervals =
		params.businessHours !== undefined
			? getClinicBusinessIntervalsForDate(params.isoDate, params.businessHours)
			: [];

	if (params.showBusinessHoursOverlay && hasBusinessHours) {
		let cursor = gridStart;
		for (const session of businessIntervals) {
			if (session.startMinute > cursor) {
				const endMin = Math.min(session.startMinute, gridEnd);
				if (endMin > cursor) {
					zones.push({
						key: `closed-before-${cursor}`,
						topPx: (cursor - gridStart) * CALENDAR_PX_PER_MINUTE,
						heightPx: (endMin - cursor) * CALENDAR_PX_PER_MINUTE,
						label:
							businessIntervals.length === 0
								? "วันหยุดประจำสัปดาห์คลินิก"
								: "นอกเวลาทำการคลินิก",
						kind: "UNAVAILABLE",
					});
				}
			}
			cursor = Math.max(cursor, session.endMinute);
		}
		if (cursor < gridEnd) {
			zones.push({
				key: `closed-after-${cursor}`,
				topPx: (cursor - gridStart) * CALENDAR_PX_PER_MINUTE,
				heightPx: (gridEnd - cursor) * CALENDAR_PX_PER_MINUTE,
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
		const overlaySessions = hasBusinessHours
			? businessIntervals
			: [{ startMinute: gridStart, endMinute: gridEnd }];
		for (const session of overlaySessions) {
			const sessionStart = Math.max(gridStart, session.startMinute);
			const sessionEnd = Math.min(gridEnd, session.endMinute);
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
							topPx: (dutyCursor - gridStart) * CALENDAR_PX_PER_MINUTE,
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
					topPx: (dutyCursor - gridStart) * CALENDAR_PX_PER_MINUTE,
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
				gridStart,
				getBangkokMinuteOfDay(leave.startAt),
			);
			const endMin = Math.min(gridEnd, getBangkokMinuteOfDay(leave.endAt));
			if (endMin > startMin) {
				zones.push({
					key: `leave-${leave.leaveId}`,
					topPx: (startMin - gridStart) * CALENDAR_PX_PER_MINUTE,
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
			const startMin = Math.max(gridStart, getBangkokMinuteOfDay(exc.startAt));
			const endMin = Math.min(gridEnd, getBangkokMinuteOfDay(exc.endAt));
			if (endMin > startMin) {
				zones.push({
					key: `exc-${exc.scheduleExceptionId}`,
					topPx: (startMin - gridStart) * CALENDAR_PX_PER_MINUTE,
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
