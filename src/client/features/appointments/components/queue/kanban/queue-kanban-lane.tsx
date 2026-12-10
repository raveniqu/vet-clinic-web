import { cn } from "cn";
import {
	ArrowDownToLine,
	CheckCircle2,
	Clock,
	PauseCircle,
	Stethoscope,
} from "lucide-react";
import { QueueCardProvider } from "#/client/features/appointments/contexts/queue-card.context";
import { useQueueLane } from "#/client/features/appointments/hooks/use-queue-lane";
import type { QueueLaneId } from "#/client/features/appointments/models/queue.model";
import { QueueLaneEmpty } from "#/client/features/appointments-old/components/queue/queue-lane-empty";
import {
	GhostBadge,
	InfoBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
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

function renderLaneBadge(laneId: QueueLaneId, count: number) {
	switch (laneId) {
		case "WAITING":
			return (
				<WarningBadge className="tabular-nums">
					<Clock aria-hidden="true" />
					<span>{count}</span>
				</WarningBadge>
			);
		case "IN_SERVICE":
			return (
				<InfoBadge className="tabular-nums">
					<Stethoscope aria-hidden="true" />
					<span>{count}</span>
				</InfoBadge>
			);
		case "ON_HOLD":
			return (
				<GhostBadge className="tabular-nums">
					<PauseCircle aria-hidden="true" />
					<span>{count}</span>
				</GhostBadge>
			);
		case "COMPLETED":
			return (
				<SuccessBadge className="tabular-nums">
					<CheckCircle2 aria-hidden="true" />
					<span>{count}</span>
				</SuccessBadge>
			);
	}
}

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
				<AppCardAction>{renderLaneBadge(laneId, visibleCount)}</AppCardAction>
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
					<QueueLaneEmpty />
				)}
			</AppCardContent>
		</AppCard>
	);
}
