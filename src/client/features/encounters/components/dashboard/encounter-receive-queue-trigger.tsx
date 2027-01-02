import { Stethoscope } from "lucide-react";
import { useEncounterReceiveQueueTrigger } from "#/client/features/encounters/hooks/use-encounter-receive-queue-trigger";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function EncounterReceiveQueueTrigger() {
	const { isVisible, isMobile, waitingCount, onTrigger } =
		useEncounterReceiveQueueTrigger();

	if (!isVisible) {
		return null;
	}

	return (
		<Button
			type="button"
			size={isMobile ? "icon-sm" : "default"}
			onClick={onTrigger}
			aria-label={
				waitingCount > 0
					? `รับเคสจากนัดหมายวันนี้ (${waitingCount} รอเข้าตรวจ)`
					: "รับเคสจากนัดหมายวันนี้"
			}
		>
			<Stethoscope aria-hidden="true" />
			<span className="sr-only md:not-sr-only">รับเคสจากนัดหมายวันนี้</span>
		</Button>
	);
}
