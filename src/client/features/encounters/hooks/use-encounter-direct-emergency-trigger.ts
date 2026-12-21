import { useEncountersOverlayContext } from "../contexts/encounters-overlay.context";
import { useEncountersScreen } from "./use-encounters-screen";

export function useEncounterDirectEmergencyTrigger() {
	const { isMobile, permissions } = useEncountersScreen();
	const { openDirectEmergency } = useEncountersOverlayContext();

	return {
		isVisible: permissions.canCreateDirectEmergency,
		isMobile,
		onTrigger: openDirectEmergency,
	};
}
