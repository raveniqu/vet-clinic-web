import { QueueKanbanBoard } from "#/client/features/appointments-old/components/queue/queue-kanban-board";
import { QueueMobileTabsBoard } from "#/client/features/appointments-old/components/queue/queue-mobile-tabs-board";
import { QueueSummary } from "#/client/features/appointments-old/components/queue/queue-summary";
import { useQueueScreen } from "#/client/features/appointments-old/hooks/use-queue-screen";

export function QueueWorkspace() {
	const { isMobile } = useQueueScreen();

	return (
		<div className="flex min-w-0 flex-col gap-4 @5xl/appointments:gap-6">
			<QueueSummary />
			{isMobile ? <QueueMobileTabsBoard /> : <QueueKanbanBoard />}
		</div>
	);
}
