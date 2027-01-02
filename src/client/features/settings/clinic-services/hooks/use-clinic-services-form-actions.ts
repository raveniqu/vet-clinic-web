import { useCallback } from "react";
import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";

export function useClinicServicesFormActions() {
	const {
		currentStep,
		isSubmitting,
		isDraftSaving,
		prevStep,
		nextStep,
		saveAsDraft,
		handleSheetOpenChange,
	} = useClinicServicesCreateFormContext();

	const handleCancel = useCallback(() => {
		handleSheetOpenChange(false);
	}, [handleSheetOpenChange]);

	const handleSaveDraft = useCallback(() => {
		void saveAsDraft();
	}, [saveAsDraft]);

	return {
		currentStep,
		totalSteps: 3,
		isSubmitting,
		isDraftSaving,
		onPrevStep: prevStep,
		onNextStep: nextStep,
		onSaveDraft: handleSaveDraft,
		onCancel: handleCancel,
	};
}
