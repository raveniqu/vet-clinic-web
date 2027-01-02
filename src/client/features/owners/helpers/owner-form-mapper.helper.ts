import {
	ownerIndividualPrefixSchema,
	ownerJuristicPrefixSchema,
} from "#/shared/schemas/owners/owner-enums.schema";
import type { RegisterOwnerInput } from "#/shared/schemas/owners/owner-inputs.schema";
import { registerOwnerInputSchema } from "#/shared/schemas/owners/owner-inputs.schema";
import type { OwnerDetailsResponse } from "#/shared/schemas/owners/owner-responses.schema";
import type {
	OwnerAddressGroupValues,
	OwnerFormValues,
} from "../models/owner-form.model";
import { hasAnyAddressValue } from "../models/owner-form.model";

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
			next.gender = null;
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
	const hasBillingAddress =
		Boolean(billing) ||
		(owner.ownerType === "INDIVIDUAL" && Boolean(owner.taxId));

	return {
		ownerType: owner.ownerType,
		prefix: owner.prefix,
		firstName: owner.firstName,
		lastName: owner.lastName ?? "",
		taxId: owner.taxId ?? "",
		dateOfBirth: owner.dateOfBirth ?? "",
		gender: owner.gender,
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
			billing && (!residential || billing.isDefault)
				? "billing"
				: "residential",
		acquisitionChannel: owner.acquisitionChannel,
		privacyPolicy: true,
		appointment: owner.consents.appointment,
	};
}

export function mapFormValuesToWritePayload(
	values: OwnerFormValues,
): RegisterOwnerInput {
	const trimmedTaxId = values.taxId.trim();
	const trimmedLineId = values.lineId.trim();
	const trimmedEmail = values.email.trim();
	const trimmedDateOfBirth = values.dateOfBirth.trim();

	const residentialGroup: OwnerAddressGroupValues = {
		addressLine: values.residentialAddressLine,
		subdistrict: values.residentialSubdistrict,
		district: values.residentialDistrict,
		province: values.residentialProvince,
		postalCode: values.residentialPostalCode,
	};
	const billingGroup: OwnerAddressGroupValues = {
		addressLine: values.billingAddressLine,
		subdistrict: values.billingSubdistrict,
		district: values.billingDistrict,
		province: values.billingProvince,
		postalCode: values.billingPostalCode,
	};

	const hasResidential = hasAnyAddressValue(residentialGroup);
	const hasBilling =
		values.hasBillingAddress && hasAnyAddressValue(billingGroup);
	const billingIsDefault =
		hasBilling && (!hasResidential || values.defaultAddressType === "billing");
	const residentialIsDefault = hasResidential && !billingIsDefault;

	const addresses = {
		residential: hasResidential
			? {
					isDefault: residentialIsDefault,
					addressLine: residentialGroup.addressLine.trim(),
					subdistrict: residentialGroup.subdistrict.trim(),
					district: residentialGroup.district.trim(),
					province: residentialGroup.province.trim(),
					postalCode: residentialGroup.postalCode.trim(),
				}
			: null,
		billing: hasBilling
			? {
					isDefault: billingIsDefault,
					addressLine: billingGroup.addressLine.trim(),
					subdistrict: billingGroup.subdistrict.trim(),
					district: billingGroup.district.trim(),
					province: billingGroup.province.trim(),
					postalCode: billingGroup.postalCode.trim(),
				}
			: null,
	};

	const commonPayload = {
		firstName: values.firstName.trim(),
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
			taxId: trimmedTaxId.length > 0 ? trimmedTaxId : null,
			dateOfBirth: trimmedDateOfBirth.length > 0 ? trimmedDateOfBirth : null,
			gender: values.gender,
		});
	}

	const juristicPrefix = ownerJuristicPrefixSchema.parse(values.prefix);
	return registerOwnerInputSchema.parse({
		...commonPayload,
		ownerType: "JURISTIC",
		prefix: juristicPrefix,
		taxId: trimmedTaxId,
	});
}
