import { UserPlus } from "lucide-react";
import { useQueueScreen } from "#/client/features/queue/hooks/use-queue-screen";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function QueueWalkInTrigger() {
	const { openWalkInSheet } = useQueueScreen();

	return (
		<Button type="button" onClick={openWalkInSheet}>
			<UserPlus data-icon="inline-start" aria-hidden="true" />
			<span>รับคิว Walk-in</span>
		</Button>
	);
}
