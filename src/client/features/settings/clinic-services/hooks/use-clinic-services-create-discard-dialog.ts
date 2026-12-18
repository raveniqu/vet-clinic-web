import { useCallback } from "react";
import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";

export function useClinicServicesCreateDiscardDialog() {
	const {
		isDiscardDialogOpen,
		isSubmitting,
		isDraftSaving,
		canSaveDraft,
		confirmDiscardCreate,
		saveAsDraft,
		handleDiscardDialogOpenChange,
	} = useClinicServicesCreateFormContext();

	const handleSaveDraft = useCallback(() => {
		void saveAsDraft();
	}, [saveAsDraft]);

	return {
		isOpen: isDiscardDialogOpen,
		isPending: isSubmitting,
		isDraftSaving,
		canSaveDraft,
		onOpenChange: handleDiscardDialogOpenChange,
		onConfirmDiscard: confirmDiscardCreate,
		onSaveDraft: handleSaveDraft,
	};
}
