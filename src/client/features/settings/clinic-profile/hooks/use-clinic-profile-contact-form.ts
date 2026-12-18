import type { ChangeEvent } from "react";
import { useCallback } from "react";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import {
	useFormErrors,
	useFormValues,
} from "#/client/shared/hooks/use-multi-step-form";
import { useClinicProfileFormContext } from "../contexts/clinic-profile-form.context";

const CONTACT_FIELD_KEYS = ["phoneNumber", "lineOaId"] as const;

export function useClinicProfileContactForm() {
	const { form, isEditing, isSubmitting, setFieldValue } =
		useClinicProfileFormContext();
	const values = useFormValues(form, CONTACT_FIELD_KEYS);
	const errors = useFormErrors(form, CONTACT_FIELD_KEYS);

	const handlePhoneNumberChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const digitsOnly = event.target.value.replace(/\D/g, "").slice(0, 10);
			setFieldValue("phoneNumber", digitsOnly);
		},
		[setFieldValue],
	);

	const handleLineOaIdChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setFieldValue("lineOaId", event.target.value);
		},
		[setFieldValue],
	);

	return {
		formattedPhoneNumber: formatPhoneNumber(values.phoneNumber),
		lineOaId: values.lineOaId,
		errors,
		isInputDisabled: !isEditing || isSubmitting,
		isViewLocked: !isEditing,
		handlePhoneNumberChange,
		handleLineOaIdChange,
	};
}
