import { z } from "zod";
import { createPaginatedResultSchema } from "../pagination.schema";
import {
	acquisitionChannelSchema,
	ownerCodeSchema,
	ownerGenderSchema,
	ownerIndividualPrefixSchema,
	ownerJuristicPrefixSchema,
} from "./owner-enums.schema";

export const ownerAddressSchema = z.object({
	addressId: z.int().positive().nullable(),
	isDefault: z.boolean(),
	addressLine: z.string().min(1).max(255),
	subdistrict: z.string().min(1).max(100),
	district: z.string().min(1).max(100),
	province: z.string().min(1).max(100),
	postalCode: z.string().min(1).max(10),
});
export type OwnerAddressDto = z.infer<typeof ownerAddressSchema>;

export const ownerSummaryAddressSchema = z.object({
	addressId: z.int().positive(),
	addressLine: z.string().min(1).max(255),
	subdistrict: z.string().min(1).max(100),
	district: z.string().min(1).max(100),
	province: z.string().min(1).max(100),
	postalCode: z.string().min(1).max(10),
});
export type OwnerSummaryAddressDto = z.infer<typeof ownerSummaryAddressSchema>;

export const ownerConsentsSchema = z.object({
	privacyPolicy: z.boolean(),
	appointment: z.boolean(),
});
export type OwnerConsentsDto = z.infer<typeof ownerConsentsSchema>;

const ownerDetailsCommonFields = {
	ownerId: z.int().positive(),
	ownerCode: ownerCodeSchema,
	firstName: z.string().min(1).max(255),
	phoneNumber: z.string().min(1).max(30),
	lineId: z.string().max(100).nullable(),
	email: z.email().max(255).nullable(),
	acquisitionChannel: acquisitionChannelSchema,
	consents: ownerConsentsSchema,
	createdAt: z.iso.datetime({ offset: true }),
	updatedAt: z.iso.datetime({ offset: true }),
};

export const ownerIndividualDetailsSchema = z.object({
	...ownerDetailsCommonFields,
	ownerType: z.literal("INDIVIDUAL"),
	prefix: ownerIndividualPrefixSchema,
	lastName: z.string().max(100).nullable(),
	taxId: z
		.string()
		.regex(/^[0-9]{13}$/)
		.nullable(),
	dateOfBirth: z.iso.date().nullable(),
	gender: ownerGenderSchema.nullable(),
	addresses: z.object({
		residential: ownerAddressSchema.nullable(),
		billing: ownerAddressSchema.nullable(),
	}),
});

export const ownerJuristicDetailsSchema = z.object({
	...ownerDetailsCommonFields,
	ownerType: z.literal("JURISTIC"),
	prefix: ownerJuristicPrefixSchema,
	lastName: z.null(),
	taxId: z.string().regex(/^[0-9]{13}$/),
	dateOfBirth: z.null(),
	gender: z.null(),
	addresses: z.object({
		residential: ownerAddressSchema,
		billing: ownerAddressSchema.nullable(),
	}),
});

export const ownerDetailsResponseSchema = z.discriminatedUnion("ownerType", [
	ownerIndividualDetailsSchema,
	ownerJuristicDetailsSchema,
]);
export type OwnerDetailsResponse = z.infer<typeof ownerDetailsResponseSchema>;

const ownerListItemCommonFields = {
	ownerId: z.int().positive(),
	ownerCode: ownerCodeSchema,
	firstName: z.string().min(1).max(255),
	phoneNumber: z.string().min(1).max(30),
	lineId: z.string().max(100).nullable(),
	email: z.email().max(255).nullable(),
	acquisitionChannel: acquisitionChannelSchema,
	defaultAddress: ownerSummaryAddressSchema.nullable(),
	consents: ownerConsentsSchema,
	petCount: z.int().min(0).optional(),
	createdAt: z.iso.datetime({ offset: true }),
};

export const ownerListItemSchema = z.discriminatedUnion("ownerType", [
	z.object({
		...ownerListItemCommonFields,
		ownerType: z.literal("INDIVIDUAL"),
		prefix: ownerIndividualPrefixSchema,
		lastName: z.string().max(100).nullable(),
		taxId: z
			.string()
			.regex(/^([0-9]{3}X{6}[0-9]{4}|[0-9]{13})$/)
			.nullable(),
	}),
	z.object({
		...ownerListItemCommonFields,
		ownerType: z.literal("JURISTIC"),
		prefix: ownerJuristicPrefixSchema,
		lastName: z.null(),
		taxId: z.string().regex(/^([0-9]{3}X{6}[0-9]{4}|[0-9]{13})$/),
	}),
]);
export type OwnerListItem = z.infer<typeof ownerListItemSchema>;

export const ownerListResponseSchema =
	createPaginatedResultSchema(ownerListItemSchema);
export type OwnerListResponse = z.infer<typeof ownerListResponseSchema>;
