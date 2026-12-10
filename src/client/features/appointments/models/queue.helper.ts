import type {
	QueuePriorityLevelDto,
	QueueStatusDto,
} from "#/shared/schemas/appointments.schema";
import type { QueueEntryItem, QueueLaneId } from "./queue.model";

export function mapQueueStatusToLane(status: QueueStatusDto): QueueLaneId {
	switch (status) {
		case "WAITING":
			return "WAITING";
		case "IN_SERVICE":
			return "IN_SERVICE";
		case "ON_HOLD":
		case "SKIPPED":
			return "ON_HOLD";
		case "COMPLETED":
		case "CANCELLED":
			return "COMPLETED";
	}
}

export function mapLaneToDefaultStatus(laneId: QueueLaneId): QueueStatusDto {
	switch (laneId) {
		case "WAITING":
			return "WAITING";
		case "IN_SERVICE":
			return "IN_SERVICE";
		case "ON_HOLD":
			return "ON_HOLD";
		case "COMPLETED":
			return "COMPLETED";
	}
}

const PRIORITY_SORT_WEIGHT: Record<QueuePriorityLevelDto, number> = {
	EMERGENCY: 0,
	URGENT: 1,
	NORMAL: 2,
};

export function sortQueueEntries(
	entries: readonly QueueEntryItem[],
): QueueEntryItem[] {
	return [...entries].sort((a, b) => {
		const priorityDiff =
			PRIORITY_SORT_WEIGHT[a.priorityLevel] -
			PRIORITY_SORT_WEIGHT[b.priorityLevel];
		if (priorityDiff !== 0) return priorityDiff;

		const arrivedDiff =
			new Date(a.arrivedAt).getTime() - new Date(b.arrivedAt).getTime();
		if (arrivedDiff !== 0) return arrivedDiff;

		return a.sequenceNumber - b.sequenceNumber;
	});
}
