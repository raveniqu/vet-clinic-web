import { cn } from "cn";
import { ArrowDownToLine } from "lucide-react";
import { QueueCardProvider } from "#/client/features/appointments/contexts/queue/queue-card.context";
import { useQueueLane } from "#/client/features/appointments/hooks/queue/use-queue-lane";
import { renderKanbanLaneBadge } from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	Alert,
	AlertDescription,
} from "#/client/shared/shadcn/components/ui/alert";
import { QueueKanbanCard } from "./queue-kanban-card";
import { QueueKanbanLaneEmpty } from "./queue-kanbar-lane-empty";

export function QueueKanbanLane() {
	const {
		laneId,
		title,
		description,
		entries,
		visibleCount,
		isDragOver,
		setLaneRef,
		handleDragOver,
		handleDragLeave,
		handleDrop,
	} = useQueueLane();

	return (
		<AppCard
			ref={setLaneRef}
			className={cn(
				"transition-colors duration-150 motion-reduce:transition-none",
				isDragOver ? "bg-primary/10" : undefined,
			)}
		>
			<AppCardHeader className="px-4">
				<AppCardTitle>{title}</AppCardTitle>
				<AppCardDescription className="truncate">
					{description}
				</AppCardDescription>
				<AppCardAction>
					{renderKanbanLaneBadge(laneId, visibleCount)}
				</AppCardAction>
			</AppCardHeader>
			<AppCardContent
				onDragOver={handleDragOver}
				onDragLeave={handleDragLeave}
				onDrop={handleDrop}
				className="gap-4 p-4 lg:p-4"
			>
				{isDragOver ? (
					<Alert className="gap-2 rounded-2xl has-[>svg]:gap-x-4">
						<ArrowDownToLine aria-hidden="true" />
						<AlertDescription className="text-sm leading-relaxed">
							วางการ์ดเพื่อย้ายมาที่ "{title}"
						</AlertDescription>
					</Alert>
				) : null}

				{entries.length > 0 ? (
					entries.map((entry) => (
						<QueueCardProvider key={entry.queueEntryId} entry={entry}>
							<QueueKanbanCard />
						</QueueCardProvider>
					))
				) : (
					<QueueKanbanLaneEmpty />
				)}
			</AppCardContent>
		</AppCard>
	);
}
