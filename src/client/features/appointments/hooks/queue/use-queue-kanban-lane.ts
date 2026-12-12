import type { DragEvent } from "react";
import { useCallback, useMemo } from "react";
import { useQueueBoardDndContext } from "#/client/features/appointments/contexts/queue/queue-board-dnd.context";
import { useQueueFilterContext } from "#/client/features/appointments/contexts/queue/queue-filter.context";
import { useQueueLaneContext } from "#/client/features/appointments/contexts/queue/queue-lane.context";
import {
	filterQueueEntries,
	mapQueueStatusToLane,
} from "#/client/features/appointments/helpers/queue/queue-status.helper";
import { useQueueBoardData } from "./use-queues";

export function useQueueKanbanLane() {
	const { lane } = useQueueLaneContext();
	const { sortedQueueEntries } = useQueueBoardData();
	const { vetFilterId, priorityFilter, hasActiveFilters } =
		useQueueFilterContext();
	const {
		activeDropLaneId,
		handleLaneDragOver,
		handleLaneDragLeave,
		handleLaneDrop,
	} = useQueueBoardDndContext();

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

	const handleDragOver = useCallback(
		(event: DragEvent<HTMLDivElement>) => {
			event.preventDefault();
			event.dataTransfer.dropEffect = "move";
			handleLaneDragOver(lane.id);
		},
		[handleLaneDragOver, lane.id],
	);

	const handleDragLeave = useCallback(
		(event: DragEvent<HTMLDivElement>) => {
			const relatedTarget = event.relatedTarget as Node | null;
			if (relatedTarget && event.currentTarget.contains(relatedTarget)) {
				return;
			}
			handleLaneDragLeave(lane.id);
		},
		[handleLaneDragLeave, lane.id],
	);

	const handleDrop = useCallback(
		(event: DragEvent<HTMLDivElement>) => {
			event.preventDefault();
			handleLaneDrop(lane.id);
		},
		[handleLaneDrop, lane.id],
	);

	return {
		laneId: lane.id,
		title: lane.title,
		description: lane.description,
		entries,
		visibleCount: entries.length,
		hasActiveFilters,
		isDragOver,
		handleDragOver,
		handleDragLeave,
		handleDrop,
	};
}
