import { getBangkokMinuteOfDay } from "#/client/shared/helpers/bangkok-time.helper";
import type { AppointmentItemDto } from "#/shared/schemas/appointments-old.schema";

export interface PositionedCalendarEvent {
	appointment: AppointmentItemDto;
	startMinute: number;
	endMinute: number;
	columnIndex: number;
	columnCount: number;
}

/**
 * Computes side-by-side column geometry for overlapping appointments in the same column,
 * matching iOS/macOS Calendar overlap clustering.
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
