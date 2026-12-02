import { useMemo } from "react";
import { useQueueBoardContext } from "#/client/features/queue/contexts/queue-board.context";
import { mapQueueStatusToLane } from "#/client/features/queue/models/queue.helpers";
import type { QueueLaneId } from "#/client/features/queue/models/queue.model";
import { QUEUE_LANES } from "#/client/features/queue/models/queue.model";

export function useQueueMobileTabs() {
	const {
		filteredQueueEntries,
		showCancelledInBoard,
		mobileActiveLane,
		setMobileActiveLane,
	} = useQueueBoardContext();

	const laneTabs = useMemo(() => {
		const counts = new Map<QueueLaneId, number>();
		for (const lane of QUEUE_LANES) {
			counts.set(lane.id, 0);
		}
		for (const entry of filteredQueueEntries) {
			const laneId = mapQueueStatusToLane(entry.queueStatus);
			counts.set(laneId, (counts.get(laneId) ?? 0) + 1);
		}

		return QUEUE_LANES.map((lane) => ({
			id: lane.id,
			title:
				lane.id === "COMPLETED" && showCancelledInBoard
					? "เสร็จสิ้น/ยกเลิก"
					: lane.title,
			count: counts.get(lane.id) ?? 0,
		}));
	}, [filteredQueueEntries, showCancelledInBoard]);

	const handleTabChange = (value: string) => {
		const matched = QUEUE_LANES.find((lane) => lane.id === value);
		if (matched) {
			setMobileActiveLane(matched.id);
		}
	};

	return {
		laneTabs,
		mobileActiveLane,
		handleTabChange,
	};
}
