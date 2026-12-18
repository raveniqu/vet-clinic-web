import type { ChangeEvent } from "react";
import { useCallback } from "react";
import {
	useFormErrors,
	useFormValues,
} from "#/client/shared/hooks/use-multi-step-form";
import { useClinicProfileFormContext } from "../contexts/clinic-profile-form.context";

const INFO_FIELD_KEYS = ["clinicName", "licenseNumber"] as const;

export function useClinicProfileInfoForm() {
	const { form, isEditing, isSubmitting, clinicNameInputRef, setFieldValue } =
		useClinicProfileFormContext();
	const values = useFormValues(form, INFO_FIELD_KEYS);
	const errors = useFormErrors(form, INFO_FIELD_KEYS);

	const handleClinicNameChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setFieldValue("clinicName", event.target.value);
		},
		[setFieldValue],
	);

	const handleLicenseNumberChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setFieldValue("licenseNumber", event.target.value);
		},
		[setFieldValue],
	);

	return {
		values,
		errors,
		clinicNameInputRef,
		isInputDisabled: !isEditing || isSubmitting,
		isViewLocked: !isEditing,
		handleClinicNameChange,
		handleLicenseNumberChange,
	};
}
