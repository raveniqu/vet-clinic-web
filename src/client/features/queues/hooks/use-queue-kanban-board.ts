import { useQueueOverlayContext } from "#/client/features/queues/contexts/queue-overlay.context";
import { QUEUE_LANES } from "#/client/features/queues/models/queue-board.model";

export function useQueueKanbanBoard() {
	const { registerKanbanLaneRef } = useQueueOverlayContext();

	return {
		lanes: QUEUE_LANES,
		registerKanbanLaneRef,
	};
}
