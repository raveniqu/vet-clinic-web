import { Siren } from "lucide-react";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useEncounterDirectEmergencyTrigger } from "../../hooks/use-encounter-direct-emergency-trigger";

export function EncounterDirectEmergencyTrigger() {
	const { isVisible, isMobile, onTrigger } =
		useEncounterDirectEmergencyTrigger();

	if (!isVisible) {
		return null;
	}

	return (
		<Button
			type="button"
			variant="secondary"
			size={isMobile ? "icon-sm" : "default"}
			onClick={onTrigger}
			aria-label="เปิดเคสฉุกเฉินตรง"
			className="bg-destructive/10 text-destructive hover:bg-destructive/20 hover:text-destructive"
		>
			<Siren aria-hidden="true" />
			<span className="sr-only md:not-sr-only">เปิดเคสฉุกเฉินตรง</span>
		</Button>
	);
}
