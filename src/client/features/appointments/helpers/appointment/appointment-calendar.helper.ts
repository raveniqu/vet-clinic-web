import { getBangkokMinuteOfDay } from "#/client/shared/helpers/bangkok-time.helper";
import type { AppointmentItemDto } from "#/shared/schemas/appointments/appointment-responses.schema";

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

export interface PositionedCalendarEvent {
	appointment: AppointmentItemDto;
	startMinute: number;
	endMinute: number;
	columnIndex: number;
	columnCount: number;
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

export function formatThaiTimeRangeFromIsos(
	startIso: string,
	endIso: string,
): string {
	const start = new Date(startIso);
	const end = new Date(endIso);
	if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "—";
	return `${THAI_TIME_FORMATTER.format(start)}–${THAI_TIME_FORMATTER.format(end)} น.`;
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
