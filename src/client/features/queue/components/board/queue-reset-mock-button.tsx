import { RotateCcw } from "lucide-react";
import { useQueueToolbar } from "#/client/features/queue/hooks/use-queue-toolbar";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function QueueResetMockButton() {
	const { resetMockWorkspace } = useQueueToolbar();

	return (
		<Button
			type="button"
			variant="ghost"
			size="sm"
			onClick={resetMockWorkspace}
		>
			<RotateCcw data-icon="inline-start" aria-hidden="true" />
			<span>รีเซ็ตข้อมูลจำลอง</span>
		</Button>
	);
}
