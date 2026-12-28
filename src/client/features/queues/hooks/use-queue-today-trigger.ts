import { useQueueOverlayContext } from "#/client/features/queues/contexts/queue-overlay.context";
import { useQueueBoardData } from "#/client/features/queues/hooks/use-queues";

export function useQueueTodayTrigger() {
	const { pendingCheckInCount } = useQueueBoardData();
	const { openTodaySheet } = useQueueOverlayContext();

	return {
		pendingCheckInCount,
		openTodaySheet,
	};
}
