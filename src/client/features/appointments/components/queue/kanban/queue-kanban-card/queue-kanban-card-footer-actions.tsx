import { ArrowRight, Check, ClipboardPlus } from "lucide-react";
import { useQueueKanbanCard } from "#/client/features/appointments/hooks/queue/use-queue-kanban-card";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function QueueKanbanCardFooterActions() {
	const { primaryAction, isInService, handleOpenOpd, handlePrimaryAction } =
		useQueueKanbanCard();
	const isMobile = useIsMobile();

	return (
		<>
			{isInService ? (
				<div className="flex shrink-0 items-center justify-end gap-2">
					<Button
						type="button"
						size={isMobile ? "sm" : "xs"}
						variant="default"
						onClick={handleOpenOpd}
					>
						<ClipboardPlus data-icon="inline-start" aria-hidden="true" />
						<span>เปิด OPD</span>
					</Button>
					<Button
						type="button"
						size={isMobile ? "sm" : "xs"}
						variant="ghost"
						className="min-w-0"
						onClick={handlePrimaryAction}
					>
						<Check data-icon="inline-start" aria-hidden="true" />
						<span>{primaryAction?.label}</span>
					</Button>
				</div>
			) : (
				<Button
					type="button"
					size="xs"
					variant="ghost"
					className="justify-end"
					onClick={handlePrimaryAction}
				>
					<span>{primaryAction?.label}</span>
					<ArrowRight data-icon="inline-end" aria-hidden="true" />
				</Button>
			)}
		</>
	);
}
