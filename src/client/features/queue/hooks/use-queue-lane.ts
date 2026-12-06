import type { DragEvent } from "react";
import { useCallback, useMemo } from "react";
import { useQueueBoardContext } from "#/client/features/queue/contexts/queue-board.context";
import { useQueueLaneContext } from "#/client/features/queue/contexts/queue-lane.context";
import {
	mapLaneToDefaultStatus,
	mapQueueStatusToLane,
} from "#/client/features/queue/models/queue.helpers";
import { QUEUE_LANES } from "#/client/features/queue/models/queue.model";

export function useQueueLane() {
	const laneId = useQueueLaneContext();
	const {
		queueEntries,
		filteredQueueEntries,
		showCancelledInBoard,
		hasActiveFilters,
		clearAllFilters,
		draggedQueueId,
		setDraggedQueueId,
		dragOverLaneId,
		setDragOverLaneId,
		requestStatusTransition,
		setIsWalkInSheetOpen,
		setIsAppointmentsSheetOpen,
		registerKanbanLaneRef,
	} = useQueueBoardContext();

	const setLaneRef = useCallback(
		(element: HTMLDivElement | null) => {
			registerKanbanLaneRef(laneId, element);
		},
		[laneId, registerKanbanLaneRef],
	);

	const laneMeta = useMemo(
		() => QUEUE_LANES.find((lane) => lane.id === laneId) ?? QUEUE_LANES[0],
		[laneId],
	);

	const entries = useMemo(
		() =>
			filteredQueueEntries.filter(
				(entry) => mapQueueStatusToLane(entry.queueStatus) === laneId,
			),
		[filteredQueueEntries, laneId],
	);

	const totalLaneCount = useMemo(
		() =>
			queueEntries.filter((entry) => {
				if (entry.queueStatus === "CANCELLED" && !showCancelledInBoard) {
					return false;
				}
				return mapQueueStatusToLane(entry.queueStatus) === laneId;
			}).length,
		[laneId, queueEntries, showCancelledInBoard],
	);

	const isCompletedWithCancelled =
		laneId === "COMPLETED" && showCancelledInBoard;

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
		title: isCompletedWithCancelled ? "เสร็จสิ้น / ยกเลิก" : laneMeta.title,
		description: laneMeta.description,
		entries,
		visibleCount: entries.length,
		totalLaneCount,
		hasActiveFilters,
		isDragOver,
		canDropCurrentDrag,
		setLaneRef,
		handleDragOver,
		handleDragLeave,
		handleDrop,
		clearAllFilters,
		openWalkIn,
		openAppointments,
	};
}
