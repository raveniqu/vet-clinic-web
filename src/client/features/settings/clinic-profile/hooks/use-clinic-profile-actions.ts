import { useClinicProfileFormContext } from "../contexts/clinic-profile-form.context";

export function useClinicProfileActions() {
	const { isEditing, isSubmitting, startEditing, requestCancel } =
		useClinicProfileFormContext();

	return {
		isEditing,
		isSubmitting,
		startEditing,
		requestCancel,
	};
}
