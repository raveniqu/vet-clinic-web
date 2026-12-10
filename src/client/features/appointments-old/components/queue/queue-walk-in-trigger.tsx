import { UserRoundPlus } from "lucide-react";
import { useQueueScreen } from "#/client/features/appointments-old/hooks/use-queue-screen";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function QueueWalkInTrigger() {
	const { openWalkInSheet } = useQueueScreen();
	const isMobile = useIsMobile();

	return (
		<Button
			type="button"
			onClick={openWalkInSheet}
			size={isMobile ? "icon-sm" : "default"}
		>
			<UserRoundPlus data-icon="inline-start" aria-hidden="true" />
			<span className="sr-only md:not-sr-only">เปิดเคสใหม่</span>
		</Button>
	);
}
