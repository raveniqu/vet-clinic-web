import { ClipboardPlus } from "lucide-react";
import { useQueueOpenNewCaseTrigger } from "#/client/features/appointments/hooks/queue/use-queue-open-new-case-trigger";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function QueueOpenNewCaseTrigger() {
	const { isMobile, openWalkInSheet } = useQueueOpenNewCaseTrigger();

	return (
		<Button
			type="button"
			variant="default"
			size={isMobile ? "icon-sm" : "default"}
			className={isMobile ? undefined : "min-w-38"}
			aria-label="เปิดเคสใหม่"
			onClick={openWalkInSheet}
		>
			<ClipboardPlus aria-hidden="true" />
			<span className="sr-only md:not-sr-only">เปิดเคสใหม่</span>
		</Button>
	);
}
