import { useClinicProfileFormContext } from "../contexts/clinic-profile-form.context";

export function useClinicProfileDiscardDialog() {
	const {
		isDiscardDialogOpen,
		isSubmitting,
		confirmDiscardChanges,
		handleDiscardDialogOpenChange,
	} = useClinicProfileFormContext();

	return {
		isOpen: isDiscardDialogOpen,
		isSubmitting,
		onOpenChange: handleDiscardDialogOpenChange,
		onConfirm: confirmDiscardChanges,
	};
}
