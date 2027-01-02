import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";

export function useClinicServicesForm() {
	const { currentStep } = useClinicServicesCreateFormContext();

	return {
		currentStep,
	};
}
