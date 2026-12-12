import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import { useQueueBoardData } from "#/client/features/appointments/hooks/queue/use-queues";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function useQueueTodayTrigger() {
	const isMobile = useIsMobile();
	const { pendingCheckInCount } = useQueueBoardData();
	const { openTodaySheet } = useQueueOverlayContext();

	return {
		isMobile,
		pendingCheckInCount,
		openTodaySheet,
	};
}
