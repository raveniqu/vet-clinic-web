import type { ChangeEvent } from "react";
import { useCallback } from "react";
import { formatTaxId } from "#/client/shared/helpers/formatters";
import {
	useFormErrors,
	useFormValues,
} from "#/client/shared/hooks/use-multi-step-form";
import { useClinicProfileFormContext } from "../contexts/clinic-profile-form.context";
import { sanitizeVatRateInput } from "../helpers/clinic-profile-form.helper";

const TAX_FIELD_KEYS = ["taxId", "isVatRegistered", "defaultVatRate"] as const;

export function useClinicProfileTaxForm() {
	const { form, isEditing, isSubmitting, setFieldValue } =
		useClinicProfileFormContext();
	const values = useFormValues(form, TAX_FIELD_KEYS);
	const errors = useFormErrors(form, TAX_FIELD_KEYS);

	const handleTaxIdChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const digitsOnly = event.target.value.replace(/\D/g, "").slice(0, 13);
			setFieldValue("taxId", digitsOnly);
		},
		[setFieldValue],
	);

	const handleVatStatusChange = useCallback(
		(nextValues: readonly string[]) => {
			const selected = nextValues[0];
			if (selected === "registered") {
				setFieldValue("isVatRegistered", true);
			} else if (selected === "unregistered") {
				setFieldValue("isVatRegistered", false);
			}
		},
		[setFieldValue],
	);

	const handleDefaultVatRateChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setFieldValue("defaultVatRate", sanitizeVatRateInput(event.target.value));
		},
		[setFieldValue],
	);

	return {
		formattedTaxId: formatTaxId(values.taxId),
		isVatRegistered: values.isVatRegistered,
		vatStatusValue: values.isVatRegistered ? "registered" : "unregistered",
		defaultVatRate: values.defaultVatRate,
		errors,
		isInputDisabled: !isEditing || isSubmitting,
		isViewLocked: !isEditing,
		handleTaxIdChange,
		handleVatStatusChange,
		handleDefaultVatRateChange,
	};
}
