import { QueueWorkspace } from "#/client/features/queue/components/board/queue-workspace";
import { QueueBoardProvider } from "#/client/features/queue/contexts/queue-board.context";

export function QueueScreen() {
	return (
		<QueueBoardProvider>
			<QueueWorkspace />
		</QueueBoardProvider>
	);
}
