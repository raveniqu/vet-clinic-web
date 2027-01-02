import { useEmergencyRegistrationContext } from "../contexts/emergency-registration.context";

export function useEmergencyQueueIntake() {
	const { isQueueMode, form, isPending } = useEmergencyRegistrationContext();

	return {
		shouldRender: isQueueMode,
		form,
		isPending,
	};
}
