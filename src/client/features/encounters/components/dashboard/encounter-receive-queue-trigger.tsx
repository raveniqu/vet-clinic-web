import { Stethoscope } from "lucide-react";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useEncounterReceiveQueueTrigger } from "../../hooks/use-encounter-receive-queue-trigger";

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
					? `รับเคสจากคิวรอตรวจ (${waitingCount} คิวรอ)`
					: "รับเคสจากคิวรอตรวจ"
			}
		>
			<Stethoscope aria-hidden="true" />
			<span className="sr-only md:not-sr-only">รับเคสจากคิวรอตรวจ</span>
		</Button>
	);
}
