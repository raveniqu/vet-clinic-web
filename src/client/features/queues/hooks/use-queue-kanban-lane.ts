import { useDroppable } from "@dnd-kit/core";
import { useMemo } from "react";
import { useQueueBoardDndContext } from "#/client/features/queues/contexts/queue-board-dnd.context";
import { useQueueFilterContext } from "#/client/features/queues/contexts/queue-filter.context";
import { useQueueLaneContext } from "#/client/features/queues/contexts/queue-lane.context";
import {
	filterQueueEntries,
	mapQueueStatusToLane,
} from "#/client/features/queues/helpers/queue-status.helper";
import { useQueueBoardData } from "./use-queues";

export function useQueueKanbanLane() {
	const { lane, dndScope } = useQueueLaneContext();
	const { sortedQueueEntries } = useQueueBoardData();
	const { vetFilterId, priorityFilter, hasActiveFilters } =
		useQueueFilterContext();
	const { activeDropLaneId } = useQueueBoardDndContext();

	const { setNodeRef } = useDroppable({
		id: `queue-lane-${dndScope}-${lane.id}`,
		data: { laneId: lane.id },
	});

	const entries = useMemo(
		() =>
			filterQueueEntries(
				sortedQueueEntries,
				vetFilterId,
				priorityFilter,
			).filter((entry) => mapQueueStatusToLane(entry.queueStatus) === lane.id),
		[lane.id, priorityFilter, sortedQueueEntries, vetFilterId],
	);
	const isDragOver = activeDropLaneId === lane.id;

	return {
		laneId: lane.id,
		title: lane.title,
		description: lane.description,
		entries,
		visibleCount: entries.length,
		hasActiveFilters,
		isDragOver,
		setNodeRef,
	};
}
