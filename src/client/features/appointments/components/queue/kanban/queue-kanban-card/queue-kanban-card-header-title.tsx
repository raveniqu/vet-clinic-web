import { Dot } from "lucide-react";
import { useQueueCard } from "#/client/features/appointments/hooks/use-queue-card";
import { useQueueList } from "#/client/features/appointments/hooks/use-queue-list";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { CardTitle } from "#/client/shared/shadcn/components/ui/card";

export function QueueKanbanCardHeaderTitle() {
	const { handleOpenDetail } = useQueueCard();
	const { petName, speciesName, speciesGroup } = useQueueList();

	return (
		<CardTitle className="min-w-0 text-sm leading-relaxed">
			<Button
				variant="link"
				onClick={handleOpenDetail}
				className="px-0 hover:no-underline"
			>
				<AppSpeciesIcon
					code={speciesGroup}
					className="size-4 shrink-0 text-primary"
				/>
				<span className="truncate">{petName}</span>
				<Dot />
				<span className="shrink-0 text-xs font-normal text-muted-foreground">
					{speciesName}
				</span>
			</Button>
		</CardTitle>
	);
}
