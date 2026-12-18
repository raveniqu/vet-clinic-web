import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";
import { CREATE_CLINIC_SERVICE_STEPS } from "../models/clinic-services-create-form.model";

export function useClinicServicesStepIndicator() {
	const { currentStep, goToStep } = useClinicServicesCreateFormContext();

	return {
		steps: CREATE_CLINIC_SERVICE_STEPS,
		currentStep,
		isEdit: false,
		onGoToStep: goToStep,
	};
}
