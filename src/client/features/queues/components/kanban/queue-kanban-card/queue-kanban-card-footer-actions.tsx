import { ArrowRight, Stethoscope } from "lucide-react";
import { useQueueKanbanCard } from "#/client/features/queues/hooks/use-queue-kanban-card";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function QueueKanbanCardFooterActions() {
	const {
		primaryAction,
		isInService,
		openOpdAriaLabel,
		isOpeningOpd,
		handleOpenOpd,
		handlePrimaryAction,
	} = useQueueKanbanCard();
	const isMobile = useIsMobile();

	if (isInService) {
		return (
			<div className="flex shrink-0 items-center justify-end gap-2">
				<Button
					type="button"
					size={isMobile ? "sm" : "xs"}
					variant="default"
					disabled={isOpeningOpd}
					aria-label={openOpdAriaLabel}
					onClick={handleOpenOpd}
				>
					<Stethoscope data-icon="inline-start" aria-hidden="true" />
					<span>{isOpeningOpd ? "กำลังเปิดเวชระเบียน..." : "เปิดเวชระเบียน"}</span>
				</Button>
			</div>
		);
	}

	return (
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
	);
}
