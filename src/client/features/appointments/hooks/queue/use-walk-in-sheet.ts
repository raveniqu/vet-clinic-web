import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import { useQueueBoardData } from "./use-queues";

export function useWalkInSheet() {
	const { walkInSheetOpen, setWalkInSheetOpen, closeWalkInSheet } =
		useQueueOverlayContext();
	const { nextQueueNumber } = useQueueBoardData();

	return {
		open: walkInSheetOpen,
		onOpenChange: setWalkInSheetOpen,
		closeWalkInSheet,
		nextQueueNumber,
	};
}
