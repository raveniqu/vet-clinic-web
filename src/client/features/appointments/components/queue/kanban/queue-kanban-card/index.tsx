import { cn } from "cn";
import { useQueueCard } from "#/client/features/appointments/hooks/queue/use-queue-card";
import { useQueueList } from "#/client/features/appointments/hooks/queue/use-queue-list";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
} from "#/client/shared/shadcn/components/ui/card";
import { QueueKanbanCardContent } from "./queue-kanban-card-content";
import { QueueKanbanCardFooterActions } from "./queue-kanban-card-footer-actions";
import { QueueKanbanCardFooterTiming } from "./queue-kanban-card-footer-timing";
import { QueueKanbanCardHeaderAction } from "./queue-kanban-card-header-action";
import { QueueKanbanCardHeaderMeta } from "./queue-kanban-card-header-meta";
import { QueueKanbanCardHeaderTitle } from "./queue-kanban-card-header-title";

export function QueueKanbanCard() {
	const {
		isDragging,
		priorityBadgeKind,
		showFooter,
		primaryAction,
		handleDragStart,
		handleDragEnd,
	} = useQueueCard();
	const { isInService } = useQueueList();

	return (
		<Card
			size="sm"
			draggable
			onDragStart={handleDragStart}
			onDragEnd={handleDragEnd}
			className="relative gap-0 rounded-xl py-0 shadow-md/10 ring-0 inset-shadow-xs transition-opacity duration-150 motion-reduce:transition-none"
		>
			<CardHeader
				className={cn("gap-2 px-4 pt-4 pb-0", {
					"bg-destructive/5": priorityBadgeKind === "EMERGENCY",
					"bg-warning/5": priorityBadgeKind === "URGENT",
					"bg-muted/40": priorityBadgeKind === "NORMAL",
					"opacity-50": isDragging,
				})}
			>
				<QueueKanbanCardHeaderMeta />
				<QueueKanbanCardHeaderTitle />
				<QueueKanbanCardHeaderAction />
			</CardHeader>
			<CardContent className="flex flex-col gap-4 p-4">
				<QueueKanbanCardContent />
			</CardContent>
			{showFooter && primaryAction ? (
				<CardFooter
					className={cn(
						"relative z-10 flex gap-2 px-4 pt-0 pb-4",
						isInService
							? "flex-col items-stretch gap-3 md:flex-row md:flex-nowrap md:items-center md:gap-2"
							: "flex-wrap items-center",
					)}
				>
					<QueueKanbanCardFooterTiming />
					<QueueKanbanCardFooterActions />
				</CardFooter>
			) : null}
		</Card>
	);
}
