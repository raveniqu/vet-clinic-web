import { useEmergencyRegistrationContext } from "../contexts/emergency-registration.context";

export function useEmergencyQueueIntake() {
	const { isQueueMode, form, isPending, vetOptions } =
		useEmergencyRegistrationContext();

	return {
		shouldRender: isQueueMode,
		form,
		isPending,
		vetOptions,
	};
}
