import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";

export function useClinicServicesForm() {
	const { currentStep, isCreateCategoryMode } =
		useClinicServicesCreateFormContext();

	return {
		currentStep,
		isCreateCategoryMode,
	};
}
