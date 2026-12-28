import { AlertTriangle, Siren } from "lucide-react";
import { useQueueBoardDndContext } from "#/client/features/queues/contexts/queue-board-dnd.context";
import { getPriorityLabel } from "#/client/features/queues/helpers/queue-status.helper";
import {
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { Card } from "#/client/shared/shadcn/components/ui/card";

export function QueueKanbanDragPreview() {
	const { activeEntry } = useQueueBoardDndContext();
	if (!activeEntry) return null;

	const priorityLabel = getPriorityLabel(activeEntry.priorityLevel);

	return (
		<Card size="sm" className="w-72 gap-2 rounded-xl bg-card p-4 shadow-lg">
			<div className="flex flex-wrap items-center gap-2">
				<span className="font-mono text-xs font-bold tracking-tight text-foreground tabular-nums">
					{activeEntry.queueNumber}
				</span>
				{activeEntry.priorityLevel === "EMERGENCY" ? (
					<NegativeBadge>
						<Siren aria-hidden="true" />
						<span>{priorityLabel}</span>
					</NegativeBadge>
				) : null}
				{activeEntry.priorityLevel === "URGENT" ? (
					<WarningBadge>
						<AlertTriangle aria-hidden="true" />
						<span>{priorityLabel}</span>
					</WarningBadge>
				) : null}
			</div>
			<div className="flex min-w-0 items-center gap-2 text-sm font-semibold text-foreground">
				<AppSpeciesIcon
					code={activeEntry.speciesGroup}
					className="size-4 shrink-0 text-primary"
				/>
				<span className="truncate">{activeEntry.petName}</span>
				<span className="shrink-0 text-xs font-normal text-muted-foreground">
					{activeEntry.speciesName}
				</span>
			</div>
		</Card>
	);
}
