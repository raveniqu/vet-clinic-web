import { useCallback } from "react";
import {
	useFormErrors,
	useFormValues,
} from "#/client/shared/hooks/use-multi-step-form";
import { useOwnerFormContext } from "../contexts/owner-form.context";

const OWNER_PDPA_KEYS = ["privacyPolicy", "appointment"] as const;

export function useOwnerPdpaForm() {
	const { form, setFieldValue } = useOwnerFormContext();
	const values = useFormValues(form, OWNER_PDPA_KEYS);
	const errors = useFormErrors(form, OWNER_PDPA_KEYS);

	const handleAppointmentChange = useCallback(
		(checked: boolean) => {
			setFieldValue("appointment", checked === true);
		},
		[setFieldValue],
	);

	return {
		values,
		errors,
		handleAppointmentChange,
	};
}
