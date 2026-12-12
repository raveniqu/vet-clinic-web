import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function useQueueOpenNewCaseTrigger() {
	const isMobile = useIsMobile();
	const { openWalkInSheet } = useQueueOverlayContext();

	return {
		isMobile,
		openWalkInSheet,
	};
}
