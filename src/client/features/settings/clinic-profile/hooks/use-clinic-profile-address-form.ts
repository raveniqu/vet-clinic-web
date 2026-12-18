import { useCallback, useMemo } from "react";
import {
	useFormErrors,
	useFormValues,
} from "#/client/shared/hooks/use-multi-step-form";
import type {
	ThaiAddressFieldErrors,
	ThaiAddressFieldValues,
} from "#/client/shared/hooks/use-thai-address-fields";
import { useThaiAddressFields } from "#/client/shared/hooks/use-thai-address-fields";
import { useClinicProfileFormContext } from "../contexts/clinic-profile-form.context";

const ADDRESS_FIELD_KEYS = [
	"addressLine",
	"subdistrict",
	"district",
	"province",
	"postalCode",
] as const;

export function useClinicProfileAddressForm() {
	const { form, isEditing, isSubmitting, setFieldValue, setMultipleFields } =
		useClinicProfileFormContext();
	const values = useFormValues(form, ADDRESS_FIELD_KEYS);
	const errors = useFormErrors(form, ADDRESS_FIELD_KEYS);

	const addressValues = useMemo<ThaiAddressFieldValues>(
		() => ({
			addressLine: values.addressLine,
			subdistrict: values.subdistrict,
			district: values.district,
			province: values.province,
			postalCode: values.postalCode,
		}),
		[
			values.addressLine,
			values.subdistrict,
			values.district,
			values.province,
			values.postalCode,
		],
	);

	const addressErrors = useMemo<ThaiAddressFieldErrors>(
		() => ({
			addressLine: errors.addressLine,
			subdistrict: errors.subdistrict,
			district: errors.district,
			province: errors.province,
			postalCode: errors.postalCode,
		}),
		[
			errors.addressLine,
			errors.subdistrict,
			errors.district,
			errors.province,
			errors.postalCode,
		],
	);

	const handleFieldChange = useCallback(
		<TKey extends keyof ThaiAddressFieldValues>(
			field: TKey,
			value: ThaiAddressFieldValues[TKey],
		) => {
			setFieldValue(field, value);
		},
		[setFieldValue],
	);

	const handlePatchFields = useCallback(
		(patch: Partial<ThaiAddressFieldValues>) => {
			setMultipleFields(patch);
		},
		[setMultipleFields],
	);

	const addressController = useThaiAddressFields({
		values: addressValues,
		errors: addressErrors,
		onChangeField: handleFieldChange,
		onPatchFields: handlePatchFields,
	});

	return {
		isEditing,
		isInputDisabled: !isEditing || isSubmitting,
		isViewLocked: !isEditing,
		addressController,
	};
}
