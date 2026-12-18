import { useCallback } from "react";
import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";
import { CLINIC_SERVICE_INLINE_CATEGORY_FORM_ID } from "../models/clinic-services.model";

export function useClinicServicesFormActions() {
	const {
		currentStep,
		isSubmitting,
		isDraftSaving,
		isCreateCategoryMode,
		isInlineCategoryPending,
		prevStep,
		nextStep,
		saveAsDraft,
		handleSheetOpenChange,
		cancelInPlaceCategoryCreate,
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
		isCreateCategoryMode,
		isInlineCategoryPending,
		inlineCategoryFormId: CLINIC_SERVICE_INLINE_CATEGORY_FORM_ID,
		onPrevStep: prevStep,
		onNextStep: nextStep,
		onSaveDraft: handleSaveDraft,
		onCancel: handleCancel,
		onCancelInlineCategory: cancelInPlaceCategoryCreate,
	};
}
