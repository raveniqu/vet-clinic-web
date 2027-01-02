import { StickyNote } from "lucide-react";
import { useQueueKanbanCard } from "#/client/features/queues/hooks/use-queue-kanban-card";

export function QueueKanbanCardContent() {
	const { visitReason, hasNotes } = useQueueKanbanCard();

	return (
		<>
			<p className="line-clamp-2 text-sm leading-relaxed text-foreground">
				{visitReason}
			</p>

			{hasNotes ? (
				<div className="flex items-center justify-end gap-2 text-xs text-muted-foreground">
					<span className="inline-flex items-center gap-1 text-muted-foreground">
						<StickyNote className="size-4 shrink-0" aria-hidden="true" />
						<span>หมายเหตุ</span>
					</span>
				</div>
			) : null}
		</>
	);
}
