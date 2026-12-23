import { Siren } from "lucide-react";
import { useEncounterDirectEmergencyTrigger } from "#/client/features/encounters/hooks/use-encounter-direct-emergency-trigger";
import { BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function EncounterDirectEmergencyTrigger() {
	const { isVisible, isMobile, onTrigger } =
		useEncounterDirectEmergencyTrigger();

	if (!isVisible) {
		return null;
	}

	return (
		<Button
			type="button"
			variant="destructive"
			size={isMobile ? "icon-sm" : "default"}
			onClick={onTrigger}
			aria-label="เปิดเคสฉุกเฉินตรง"
			className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
		>
			<Siren aria-hidden="true" />
			<span className="sr-only md:not-sr-only">เปิดเคสฉุกเฉินตรง</span>
		</Button>
	);
}
