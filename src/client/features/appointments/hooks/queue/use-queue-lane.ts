import type { DragEvent } from "react";
import { useCallback, useMemo } from "react";
import { useQueueBoardContext } from "../../contexts/queue/queue-board.context";
import { useQueueLaneContext } from "../../contexts/queue/queue-lane.context";
import {
	mapLaneToDefaultStatus,
	mapQueueStatusToLane,
} from "../../models/queue.helper";
import { QUEUE_LANES } from "../../models/queue.model";

export function useQueueLane() {
	const laneId = useQueueLaneContext();
	const {
		queueEntries,
		sortedQueueEntries,
		dragOverLaneId,
		setDraggedQueueId,
		draggedQueueId,
		registerKanbanLaneRef,
		setDragOverLaneId,
		requestStatusTransition,
		setIsWalkInSheetOpen,
		setIsAppointmentsSheetOpen,
	} = useQueueBoardContext();

	const laneMeta = useMemo(
		() => QUEUE_LANES.find((lane) => lane.id === laneId) ?? QUEUE_LANES[0],
		[laneId],
	);

	const entries = useMemo(
		() =>
			sortedQueueEntries.filter(
				(entry) => mapQueueStatusToLane(entry.queueStatus) === laneId,
			),
		[sortedQueueEntries, laneId],
	);

	const draggedEntry = useMemo(
		() =>
			draggedQueueId === null
				? null
				: (queueEntries.find((item) => item.queueEntryId === draggedQueueId) ??
					null),
		[draggedQueueId, queueEntries],
	);

	const canDropCurrentDrag = useMemo(() => {
		if (!draggedEntry) return false;
		return mapQueueStatusToLane(draggedEntry.queueStatus) !== laneId;
	}, [draggedEntry, laneId]);

	const isDragOver = dragOverLaneId === laneId && canDropCurrentDrag;

	const setLaneRef = useCallback(
		(element: HTMLDivElement | null) => {
			registerKanbanLaneRef(laneId, element);
		},
		[laneId, registerKanbanLaneRef],
	);

	const handleDragOver = useCallback(
		(event: DragEvent<HTMLDivElement>) => {
			if (!canDropCurrentDrag) return;
			event.preventDefault();
			event.dataTransfer.dropEffect = "move";
			if (dragOverLaneId !== laneId) {
				setDragOverLaneId(laneId);
			}
		},
		[canDropCurrentDrag, dragOverLaneId, laneId, setDragOverLaneId],
	);

	const handleDragLeave = useCallback(
		(event: DragEvent<HTMLDivElement>) => {
			const related = event.relatedTarget as Node | null;
			if (related && event.currentTarget.contains(related)) {
				return;
			}
			if (dragOverLaneId === laneId) {
				setDragOverLaneId(null);
			}
		},
		[dragOverLaneId, laneId, setDragOverLaneId],
	);

	const handleDrop = useCallback(
		(event: DragEvent<HTMLDivElement>) => {
			event.preventDefault();
			setDragOverLaneId(null);
			const rawId = event.dataTransfer.getData("text/plain");
			const parsedId = rawId ? Number(rawId) : draggedQueueId;
			setDraggedQueueId(null);

			if (!parsedId || Number.isNaN(parsedId)) return;
			const sourceEntry = queueEntries.find(
				(item) => item.queueEntryId === parsedId,
			);
			if (!sourceEntry) return;
			if (mapQueueStatusToLane(sourceEntry.queueStatus) === laneId) return;

			const targetStatus = mapLaneToDefaultStatus(laneId);
			requestStatusTransition(parsedId, targetStatus);
		},
		[
			draggedQueueId,
			laneId,
			queueEntries,
			requestStatusTransition,
			setDragOverLaneId,
			setDraggedQueueId,
		],
	);

	const openWalkIn = useCallback(() => {
		setIsWalkInSheetOpen(true);
	}, [setIsWalkInSheetOpen]);

	const openAppointments = useCallback(() => {
		setIsAppointmentsSheetOpen(true);
	}, [setIsAppointmentsSheetOpen]);

	return {
		laneId,
		title: laneMeta.title,
		description: laneMeta.description,
		entries,
		visibleCount: entries.length,
		isDragOver,
		openWalkIn,
		openAppointments,
		setLaneRef,
		handleDragOver,
		handleDragLeave,
		handleDrop,
	};
}
