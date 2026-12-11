import {
	AlertTriangle,
	CalendarCheck,
	GripVertical,
	Siren,
} from "lucide-react";
import { useQueueCard } from "#/client/features/appointments/hooks/queue/use-queue-card";
import { useQueueList } from "#/client/features/appointments/hooks/queue/use-queue-list";
import {
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";

export function QueueKanbanCardHeaderMeta() {
	const { priorityBadgeKind, statusSubBadgeKind, isPendingProfileCompletion } =
		useQueueCard();

	const { queueNumber, priorityLabel, statusLabel, isAppointment } =
		useQueueList();

	return (
		<div className="flex min-w-0 flex-wrap items-center gap-2">
			<span className="relative z-10 inline-flex cursor-grab items-center text-muted-foreground active:cursor-pointer">
				<GripVertical className="size-4" />
			</span>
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
				<span className="inline-flex items-center gap-2 text-xs font-medium text-info">
					<CalendarCheck className="size-3 shrink-0" aria-hidden="true" />
					<span>นัดหมาย</span>
				</span>
			) : null}

			{isPendingProfileCompletion ? (
				<WarningBadge>รอเติมประวัติ</WarningBadge>
			) : null}
		</div>
	);
}
