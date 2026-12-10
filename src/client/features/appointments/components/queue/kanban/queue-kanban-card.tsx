import { useQueueCard } from "#/client/features/appointments/hooks/use-queue-card";
import { Card } from "#/client/shared/shadcn/components/ui/card";

export function QueueKanbanCard() {
	const { handleDragStart, handleDragEnd } = useQueueCard();
	return (
		<Card
			size="sm"
			draggable
			onDragStart={handleDragStart}
			onDragEnd={handleDragEnd}
		></Card>
	);
}
