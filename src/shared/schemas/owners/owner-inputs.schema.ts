import { z } from "zod";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import { paginationParamsSchema } from "../pagination.schema";
import {
	acquisitionChannelSchema,
	ownerGenderSchema,
	ownerIndividualPrefixSchema,
	ownerJuristicPrefixSchema,
	ownerTypeSchema,
} from "./owner-enums.schema";

export const ownersSearchParamsSchema = paginationParamsSchema
	.extend({
		ownerType: ownerTypeSchema.optional(),
		acquisitionChannel: acquisitionChannelSchema.optional(),
		createdFrom: z.iso.datetime({ offset: true }).optional(),
		createdTo: z.iso.datetime({ offset: true }).optional(),
	})
	.refine(
		(value) => {
			if (!value.createdFrom || !value.createdTo) {
				return true;
			}
			return Date.parse(value.createdFrom) <= Date.parse(value.createdTo);
		},
		{
			message: "createdFrom must be less than or equal to createdTo",
			path: ["createdTo"],
		},
	);
export type OwnersSearchParams = z.infer<typeof ownersSearchParamsSchema>;

export const getOwnerByIdInputSchema = z.object({
	ownerId: z.int().positive(),
});
export type GetOwnerByIdInput = z.infer<typeof getOwnerByIdInputSchema>;

export const ownerAddressInputSchema = z.object({
	isDefault: z.boolean().default(false),
	addressLine: z.string().trim().min(1).max(255),
	subdistrict: z.string().trim().min(1).max(100),
	district: z.string().trim().min(1).max(100),
	province: z.string().trim().min(1).max(100),
	postalCode: z.string().trim().min(1).max(10),
});
export type OwnerAddressInputDto = z.infer<typeof ownerAddressInputSchema>;

export const ownerWriteAddressesSchema = z
	.object({
		residential: ownerAddressInputSchema.nullable().default(null),
		billing: ownerAddressInputSchema.nullable().default(null),
	})
	.superRefine((addresses, ctx) => {
		if (addresses.residential?.isDefault && addresses.billing?.isDefault) {
			ctx.addIssue({
				code: "custom",
				message: "Only one address may be marked as default.",
				path: ["billing", "isDefault"],
			});
		}
	});
export type OwnerWriteAddressesDto = z.infer<typeof ownerWriteAddressesSchema>;

export const ownerWriteConsentsSchema = z.object({
	privacyPolicy: z.literal(true, {
		error: "Privacy policy consent must be accepted.",
	}),
	appointment: z.boolean().default(false),
});
export type OwnerWriteConsentsDto = z.infer<typeof ownerWriteConsentsSchema>;

const ownerWriteCommonFields = {
	firstName: z.string().trim().min(1).max(255),
	phoneNumber: z.string().trim().min(1).max(30),
	lineId: z.string().trim().max(100).nullable().default(null),
	email: z.email().trim().max(255).nullable().default(null),
	acquisitionChannel: acquisitionChannelSchema,
	addresses: ownerWriteAddressesSchema,
	consents: ownerWriteConsentsSchema,
};

export const ownerWritePayloadSchema = z.discriminatedUnion("ownerType", [
	z.object({
		...ownerWriteCommonFields,
		ownerType: z.literal("INDIVIDUAL"),
		prefix: ownerIndividualPrefixSchema,
		lastName: z.string().trim().min(1).max(100),
		taxId: z
			.string()
			.trim()
			.regex(/^[0-9]{13}$/)
			.nullable()
			.default(null),
		dateOfBirth: z.iso
			.date()
			.refine((value) => value <= getTodayBangkokIsoDate(), {
				message: "Date of birth must not be in the future.",
			})
			.nullable()
			.default(null),
		gender: ownerGenderSchema.nullable().default(null),
	}),
	z.object({
		...ownerWriteCommonFields,
		ownerType: z.literal("JURISTIC"),
		prefix: ownerJuristicPrefixSchema,
		taxId: z
			.string()
			.trim()
			.regex(/^[0-9]{13}$/),
	}),
]);
export type OwnerWritePayload = z.infer<typeof ownerWritePayloadSchema>;

export const registerOwnerInputSchema = ownerWritePayloadSchema;
export type RegisterOwnerInput = z.infer<typeof registerOwnerInputSchema>;

export const updateOwnerInputSchema = z.object({
	ownerId: z.int().positive(),
	payload: ownerWritePayloadSchema,
});
export type UpdateOwnerInput = z.infer<typeof updateOwnerInputSchema>;

export const deleteOwnerInputSchema = z.object({
	ownerId: z.int().positive(),
});
export type DeleteOwnerInput = z.infer<typeof deleteOwnerInputSchema>;
