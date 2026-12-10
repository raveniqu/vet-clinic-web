import type { DragEvent } from "react";
import { useCallback } from "react";
import { useQueueBoardContext } from "../contexts/queue-board.context";
import { useQueueCardContext } from "../contexts/queue-card.context";

export function useQueueCard() {
	const entry = useQueueCardContext();
	const { setDraggedQueueId, setDragOverLaneId } = useQueueBoardContext();

	const handleDragStart = useCallback(
		(event: DragEvent<HTMLDivElement>) => {
			event.dataTransfer.effectAllowed = "move";
			event.dataTransfer.setData("text/plain", String(entry.queueEntryId));
			setDraggedQueueId(entry.queueEntryId);
		},
		[entry.queueEntryId, setDraggedQueueId],
	);

	const handleDragEnd = useCallback(() => {
		setDraggedQueueId(null);
		setDragOverLaneId(null);
	}, [setDragOverLaneId, setDraggedQueueId]);

	return {
		handleDragStart,
		handleDragEnd,
	};
}
