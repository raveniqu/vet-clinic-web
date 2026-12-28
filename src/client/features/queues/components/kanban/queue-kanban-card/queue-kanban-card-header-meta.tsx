import {
	AlertTriangle,
	CalendarCheck,
	GripVertical,
	Siren,
} from "lucide-react";
import { useQueueKanbanCard } from "#/client/features/queues/hooks/use-queue-kanban-card";
import {
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";

export function QueueKanbanCardHeaderMeta() {
	const {
		draggable,
		setActivatorNodeRef,
		dragHandleAttributes,
		dragHandleListeners,
		dragHandleAriaLabel,
		queueNumber,
		priorityBadgeKind,
		priorityLabel,
		statusSubBadgeKind,
		statusLabel,
		isAppointment,
		isPendingProfileCompletion,
	} = useQueueKanbanCard();

	return (
		<div className="flex min-w-0 flex-wrap items-center gap-2">
			{draggable ? (
				<button
					ref={setActivatorNodeRef}
					type="button"
					aria-label={dragHandleAriaLabel}
					className="relative z-10 inline-flex cursor-grab touch-none items-center justify-center rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:cursor-grabbing motion-reduce:transition-none"
					{...dragHandleAttributes}
					{...dragHandleListeners}
				>
					<GripVertical className="size-4" aria-hidden="true" />
				</button>
			) : null}

			<span className="font-mono text-xs font-bold tracking-tight text-foreground tabular-nums">
				{queueNumber}
			</span>

			{priorityBadgeKind === "EMERGENCY" ? (
				<NegativeBadge>
					<Siren aria-hidden="true" />
					<span>{priorityLabel}</span>
				</NegativeBadge>
			) : null}
			{priorityBadgeKind === "URGENT" ? (
				<WarningBadge>
					<AlertTriangle aria-hidden="true" />
					<span>{priorityLabel}</span>
				</WarningBadge>
			) : null}

			{statusSubBadgeKind === "ON_HOLD" ? (
				<WarningBadge>{statusLabel}</WarningBadge>
			) : null}
			{statusSubBadgeKind === "CANCELLED" ? (
				<NegativeBadge>{statusLabel}</NegativeBadge>
			) : null}

			{isAppointment ? (
				<span className="inline-flex items-center gap-1 text-xs font-medium text-info">
					<CalendarCheck className="size-4 shrink-0" aria-hidden="true" />
					<span>นัดหมาย</span>
				</span>
			) : null}

			{isPendingProfileCompletion ? (
				<WarningBadge>รอเติมประวัติ</WarningBadge>
			) : null}
		</div>
	);
}
