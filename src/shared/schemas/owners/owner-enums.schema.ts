import { z } from "zod";

export const OWNER_CODE_MAX_LENGTH = 30;
export const OWNER_CODE_PATTERN = /^OWN-[0-9]{6}-[A-Z]{2}[0-9]{4,}$/;

export const ownerCodeSchema = z
	.string()
	.trim()
	.max(OWNER_CODE_MAX_LENGTH)
	.regex(OWNER_CODE_PATTERN);
export type OwnerCodeDto = z.infer<typeof ownerCodeSchema>;

export const ownerRegistrationCompletenessSchema = z.enum([
	"COMPLETE",
	"EMERGENCY_MINIMAL",
]);
export type OwnerRegistrationCompletenessDto = z.infer<
	typeof ownerRegistrationCompletenessSchema
>;

export const ownerTypeSchema = z.enum(["INDIVIDUAL", "JURISTIC"]);
export type OwnerTypeDto = z.infer<typeof ownerTypeSchema>;

export const ownerIndividualPrefixSchema = z.enum(["MR", "MRS", "MS"]);
export type OwnerIndividualPrefixDto = z.infer<
	typeof ownerIndividualPrefixSchema
>;

export const ownerJuristicPrefixSchema = z.enum([
	"COMMERCIAL",
	"NON_PROFIT",
	"OTHER",
]);
export type OwnerJuristicPrefixDto = z.infer<typeof ownerJuristicPrefixSchema>;

export const ownerPrefixSchema = z.enum([
	...ownerIndividualPrefixSchema.options,
	...ownerJuristicPrefixSchema.options,
]);
export type OwnerPrefixDto = z.infer<typeof ownerPrefixSchema>;

export const ownerGenderSchema = z.enum(["MALE", "FEMALE", "OTHER"]);
export type OwnerGenderDto = z.infer<typeof ownerGenderSchema>;

export const acquisitionChannelSchema = z.enum([
	"WALK_IN",
	"LINE_OA",
	"WEB_PORTAL",
	"REFERRAL",
	"SOCIAL_MEDIA",
	"CAMPAIGN",
]);
export type AcquisitionChannelDto = z.infer<typeof acquisitionChannelSchema>;
