import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import { QUEUE_LANES } from "#/client/features/appointments/models/queue/queue-board.model";

export function useQueueKanbanBoard() {
	const { registerKanbanLaneRef } = useQueueOverlayContext();

	return {
		lanes: QUEUE_LANES,
		registerKanbanLaneRef,
	};
}
