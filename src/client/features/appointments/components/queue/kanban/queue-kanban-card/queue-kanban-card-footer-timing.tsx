import { cn } from "cn";
import { Clock } from "lucide-react";
import { useQueueKanbanCard } from "#/client/features/appointments/hooks/queue/use-queue-kanban-card";

export function QueueKanbanCardFooterTiming() {
	const { isInService, isLongWait, timeReferenceIso, timeSummaryLabel } =
		useQueueKanbanCard();

	return (
		<div
			className={cn(
				"flex min-w-0 flex-wrap items-center gap-2 text-xs",
				isInService ? "md:mr-auto" : "mr-auto",
			)}
		>
			<span
				className={cn(
					"inline-flex items-center gap-2 tabular-nums",
					isLongWait ? "font-medium text-warning" : undefined,
				)}
			>
				<Clock className="size-4 shrink-0" aria-hidden="true" />
				<time dateTime={timeReferenceIso}>{timeSummaryLabel}</time>
			</span>
		</div>
	);
}
