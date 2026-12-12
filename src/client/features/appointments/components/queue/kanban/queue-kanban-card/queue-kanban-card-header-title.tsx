import { Dot } from "lucide-react";
import { useQueueKanbanCard } from "#/client/features/appointments/hooks/queue/use-queue-kanban-card";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { CardTitle } from "#/client/shared/shadcn/components/ui/card";

export function QueueKanbanCardHeaderTitle() {
	const {
		petName,
		speciesName,
		speciesGroup,
		detailTriggerAriaLabel,
		handleOpenDetail,
	} = useQueueKanbanCard();

	return (
		<CardTitle className="min-w-0 text-sm leading-relaxed">
			<button
				type="button"
				onClick={handleOpenDetail}
				aria-label={detailTriggerAriaLabel}
				className="inline-flex max-w-full min-w-0 items-center gap-2 rounded-sm text-left font-semibold text-foreground transition-colors after:absolute after:inset-0 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
			>
				<AppSpeciesIcon
					code={speciesGroup}
					className="size-4 shrink-0 text-primary"
				/>
				<span className="truncate">{petName}</span>
				<Dot className="size-4 shrink-0" aria-hidden="true" />
				<span className="shrink-0 text-xs font-normal text-muted-foreground">
					{speciesName}
				</span>
			</button>
		</CardTitle>
	);
}
