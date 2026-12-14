import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import { useQueueBoardData } from "#/client/features/appointments/hooks/queue/use-queues";

export function useQueueTodayTrigger() {
	const { pendingCheckInCount } = useQueueBoardData();
	const { openTodaySheet } = useQueueOverlayContext();

	return {
		pendingCheckInCount,
		openTodaySheet,
	};
}
