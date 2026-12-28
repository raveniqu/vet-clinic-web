import { z } from "zod";
import {
	CLINIC_ADDRESS_LINE_MAX_LENGTH,
	CLINIC_ADDRESS_PART_MAX_LENGTH,
	CLINIC_LICENSE_NUMBER_MAX_LENGTH,
	CLINIC_LINE_OA_ID_MAX_LENGTH,
	CLINIC_NAME_MAX_LENGTH,
	CLINIC_PHONE_PATTERN,
	CLINIC_POSTAL_CODE_PATTERN,
	CLINIC_TAX_ID_PATTERN,
	hasAtMostTwoDecimals,
} from "#/shared/schemas/core/core-enums.schema";

export const clinicProfileApiResponseSchema = z.object({
	id: z.int().positive(),
	clinic_name: z.string().min(1).max(CLINIC_NAME_MAX_LENGTH),
	license_no: z.string().max(CLINIC_LICENSE_NUMBER_MAX_LENGTH).nullable(),
	tax_id: z.string().regex(CLINIC_TAX_ID_PATTERN).nullable(),
	is_vat_registered: z.boolean(),
	vat_rate: z.number().finite().min(0).max(100).refine(hasAtMostTwoDecimals),
	phone_no: z.string().regex(CLINIC_PHONE_PATTERN).nullable(),
	line_oa_id: z.string().max(CLINIC_LINE_OA_ID_MAX_LENGTH).nullable(),
	address_line: z.string().max(CLINIC_ADDRESS_LINE_MAX_LENGTH).nullable(),
	subdistrict: z.string().max(CLINIC_ADDRESS_PART_MAX_LENGTH).nullable(),
	district: z.string().max(CLINIC_ADDRESS_PART_MAX_LENGTH).nullable(),
	province: z.string().max(CLINIC_ADDRESS_PART_MAX_LENGTH).nullable(),
	postal_code: z.string().regex(CLINIC_POSTAL_CODE_PATTERN).nullable(),
	created_at: z.iso.datetime({ offset: true }),
	updated_at: z.iso.datetime({ offset: true }),
});
export type ClinicProfileApiResponse = z.infer<
	typeof clinicProfileApiResponseSchema
>;

export const clinicProfileApiUpdateRequestSchema = z.strictObject({
	clinic_name: z.string().min(1).max(CLINIC_NAME_MAX_LENGTH),
	license_no: z.string().max(CLINIC_LICENSE_NUMBER_MAX_LENGTH).nullable(),
	tax_id: z.string().regex(CLINIC_TAX_ID_PATTERN).nullable(),
	is_vat_registered: z.boolean(),
	vat_rate: z
		.number()
		.finite()
		.min(0)
		.max(100)
		.refine(hasAtMostTwoDecimals)
		.nullable(),
	phone_no: z.string().regex(CLINIC_PHONE_PATTERN).nullable(),
	line_oa_id: z.string().max(CLINIC_LINE_OA_ID_MAX_LENGTH).nullable(),
	address_line: z.string().max(CLINIC_ADDRESS_LINE_MAX_LENGTH).nullable(),
	subdistrict: z.string().max(CLINIC_ADDRESS_PART_MAX_LENGTH).nullable(),
	district: z.string().max(CLINIC_ADDRESS_PART_MAX_LENGTH).nullable(),
	province: z.string().max(CLINIC_ADDRESS_PART_MAX_LENGTH).nullable(),
	postal_code: z.string().regex(CLINIC_POSTAL_CODE_PATTERN).nullable(),
});
export type ClinicProfileApiUpdateRequest = z.infer<
	typeof clinicProfileApiUpdateRequestSchema
>;
