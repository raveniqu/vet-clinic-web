import { useCallback } from "react";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { useEmergencyRegistrationContext } from "../contexts/emergency-registration.context";

export function useEmergencyRegistrationTrigger() {
	const isMobile = useIsMobile();
	const { openModal } = useEmergencyRegistrationContext();

	const handleOpenEmergencyModal = useCallback(() => {
		openModal();
	}, [openModal]);

	return {
		isMobile,
		handleOpenEmergencyModal,
	};
}
