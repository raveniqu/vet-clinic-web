import { cn } from "cn";
import { Stethoscope, StickyNote } from "lucide-react";
import { useQueueKanbanCard } from "#/client/features/appointments/hooks/queue/use-queue-kanban-card";

export function QueueKanbanCardContent() {
	const { visitReason, hasUnassignedVet, vetDisplayName, hasNotes } =
		useQueueKanbanCard();

	return (
		<>
			<p className="line-clamp-2 text-sm leading-relaxed text-foreground">
				{visitReason}
			</p>

			<div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
				<span
					className={cn(
						"inline-flex min-w-0 items-center gap-2",
						hasUnassignedVet ? "font-medium text-warning" : undefined,
					)}
				>
					<Stethoscope className="size-4 shrink-0" aria-hidden="true" />
					<span className="truncate">{vetDisplayName}</span>
				</span>
				{hasNotes ? (
					<span className="inline-flex items-center gap-1 text-muted-foreground">
						<StickyNote className="size-4 shrink-0" aria-hidden="true" />
						<span>หมายเหตุ</span>
					</span>
				) : null}
			</div>
		</>
	);
}
