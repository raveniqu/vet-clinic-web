import {
	ownerIndividualPrefixSchema,
	ownerJuristicPrefixSchema,
} from "#/shared/schemas/owners/owner-enums.schema";
import type { RegisterOwnerInput } from "#/shared/schemas/owners/owner-inputs.schema";
import { registerOwnerInputSchema } from "#/shared/schemas/owners/owner-inputs.schema";
import type { OwnerDetailsResponse } from "#/shared/schemas/owners/owner-responses.schema";
import type { OwnerFormValues } from "../models/owner-form.model";

const INDIVIDUAL_PREFIX_SET = new Set<string>(
	ownerIndividualPrefixSchema.options,
);
const JURISTIC_PREFIX_SET = new Set<string>(ownerJuristicPrefixSchema.options);

export function applyOwnerFormFieldSideEffects<
	TField extends keyof OwnerFormValues,
>(
	prev: OwnerFormValues,
	field: TField,
	value: OwnerFormValues[TField],
): OwnerFormValues {
	const next: OwnerFormValues = { ...prev, [field]: value };

	if (field === "ownerType") {
		if (value === "JURISTIC") {
			next.lastName = "";
			next.dateOfBirth = "";
			next.gender = "OTHER";
			if (!JURISTIC_PREFIX_SET.has(prev.prefix)) {
				next.prefix = "COMMERCIAL";
			}
		} else if (value === "INDIVIDUAL") {
			if (!INDIVIDUAL_PREFIX_SET.has(prev.prefix)) {
				next.prefix = "MR";
			}
		}
	}

	if (field === "hasBillingAddress" && value === false) {
		next.defaultAddressType = "residential";
	}

	return next;
}

export function mapOwnerDetailsToFormValues(
	owner: OwnerDetailsResponse,
): OwnerFormValues {
	const residential = owner.addresses.residential;
	const billing = owner.addresses.billing;
	const hasBillingAddress = Boolean(billing);

	return {
		ownerType: owner.ownerType,
		prefix: owner.prefix,
		firstName: owner.firstName,
		lastName: owner.lastName ?? "",
		taxId: owner.taxId ?? "",
		dateOfBirth: owner.dateOfBirth ?? "",
		gender: owner.gender ?? "OTHER",
		phoneNumber: owner.phoneNumber,
		lineId: owner.lineId ?? "",
		email: owner.email ?? "",
		residentialAddressLine: residential?.addressLine ?? "",
		residentialSubdistrict: residential?.subdistrict ?? "",
		residentialDistrict: residential?.district ?? "",
		residentialProvince: residential?.province ?? "",
		residentialPostalCode: residential?.postalCode ?? "",
		hasBillingAddress,
		billingAddressLine: billing?.addressLine ?? "",
		billingSubdistrict: billing?.subdistrict ?? "",
		billingDistrict: billing?.district ?? "",
		billingProvince: billing?.province ?? "",
		billingPostalCode: billing?.postalCode ?? "",
		defaultAddressType:
			hasBillingAddress && billing?.isDefault ? "billing" : "residential",
		acquisitionChannel: owner.acquisitionChannel,
		privacyPolicy: true,
		appointment: owner.consents.appointment,
	};
}

export function mapFormValuesToWritePayload(
	values: OwnerFormValues,
): RegisterOwnerInput {
	const trimmedLineId = values.lineId.trim();
	const trimmedEmail = values.email.trim();
	const billingIsDefault =
		values.hasBillingAddress && values.defaultAddressType === "billing";

	const addresses = {
		residential: {
			isDefault: !billingIsDefault,
			addressLine: values.residentialAddressLine.trim(),
			subdistrict: values.residentialSubdistrict.trim(),
			district: values.residentialDistrict.trim(),
			province: values.residentialProvince.trim(),
			postalCode: values.residentialPostalCode.trim(),
		},
		billing: values.hasBillingAddress
			? {
					isDefault: billingIsDefault,
					addressLine: values.billingAddressLine.trim(),
					subdistrict: values.billingSubdistrict.trim(),
					district: values.billingDistrict.trim(),
					province: values.billingProvince.trim(),
					postalCode: values.billingPostalCode.trim(),
				}
			: null,
	};

	const commonPayload = {
		firstName: values.firstName.trim(),
		taxId: values.taxId.trim(),
		phoneNumber: values.phoneNumber.trim(),
		lineId: trimmedLineId.length > 0 ? trimmedLineId : null,
		email: trimmedEmail.length > 0 ? trimmedEmail : null,
		acquisitionChannel: values.acquisitionChannel,
		addresses,
		consents: {
			privacyPolicy: true as const,
			appointment: values.appointment,
		},
	};

	if (values.ownerType === "INDIVIDUAL") {
		const individualPrefix = ownerIndividualPrefixSchema.parse(values.prefix);
		return registerOwnerInputSchema.parse({
			...commonPayload,
			ownerType: "INDIVIDUAL",
			prefix: individualPrefix,
			lastName: values.lastName.trim(),
			dateOfBirth: values.dateOfBirth.trim(),
			gender: values.gender,
		});
	}

	const juristicPrefix = ownerJuristicPrefixSchema.parse(values.prefix);
	return registerOwnerInputSchema.parse({
		...commonPayload,
		ownerType: "JURISTIC",
		prefix: juristicPrefix,
	});
}
