import { z } from "zod";
import {
	ownerPrefixSchema,
	ownerTypeSchema,
} from "#/shared/schemas/owners/owner-enums.schema";
import {
	PET_BREED_CODE_MAX_LENGTH,
	PET_CODE_MAX_LENGTH,
	PET_CODE_PATTERN,
	PET_COLOR_MAX_LENGTH,
	PET_MAX_WEIGHT_KG,
	PET_NAME_MAX_LENGTH,
	PET_SPECIES_CODE_MAX_LENGTH,
	petReproductiveStatusSchema,
	petSexSchema,
	petSpeciesGroupSchema,
	petStatusSchema,
	petTemperamentSchema,
} from "#/shared/schemas/pets/pet-enums.schema";

const petApiCodeSchema = z
	.string()
	.max(PET_CODE_MAX_LENGTH)
	.regex(PET_CODE_PATTERN);

const petApiMicrochipSchema = z
	.string()
	.regex(/^[0-9]{15}$/)
	.nullable();

export const petApiCreatedResourceResponseSchema = z.strictObject({
	id: z.int().positive(),
});
export type PetApiCreatedResourceResponse = z.infer<
	typeof petApiCreatedResourceResponseSchema
>;

export const petApiSpeciesItemSchema = z.object({
	id: z.int().positive(),
	species_code: z.string().min(1).max(PET_SPECIES_CODE_MAX_LENGTH),
	created_at: z.iso.datetime({ offset: true }),
});
export type PetApiSpeciesItem = z.infer<typeof petApiSpeciesItemSchema>;

export const petApiSpeciesListResponseSchema = z.object({
	species: z.array(petApiSpeciesItemSchema),
});
export type PetApiSpeciesListResponse = z.infer<
	typeof petApiSpeciesListResponseSchema
>;

export const petApiCreateSpeciesRequestSchema = z.strictObject({
	species_code: z.string().min(1).max(PET_SPECIES_CODE_MAX_LENGTH),
});
export type PetApiCreateSpeciesRequest = z.infer<
	typeof petApiCreateSpeciesRequestSchema
>;

export const petApiBreedItemSchema = z.object({
	id: z.int().positive(),
	breed_code: z.string().min(1).max(PET_BREED_CODE_MAX_LENGTH),
	created_at: z.iso.datetime({ offset: true }),
});
export type PetApiBreedItem = z.infer<typeof petApiBreedItemSchema>;

export const petApiBreedListResponseSchema = z.object({
	breeds: z.array(petApiBreedItemSchema),
});
export type PetApiBreedListResponse = z.infer<
	typeof petApiBreedListResponseSchema
>;

export const petApiCreateBreedRequestSchema = z.strictObject({
	breed_code: z.string().min(1).max(PET_BREED_CODE_MAX_LENGTH),
});
export type PetApiCreateBreedRequest = z.infer<
	typeof petApiCreateBreedRequestSchema
>;

export const petApiStatisticsResponseSchema = z.object({
	total_pets: z.int().min(0),
	total_dogs: z.int().min(0),
	total_cats: z.int().min(0),
});
export type PetApiStatisticsResponse = z.infer<
	typeof petApiStatisticsResponseSchema
>;

export const petApiListOwnerSummarySchema = z.object({
	id: z.int().positive(),
	prefix: ownerPrefixSchema,
	first_name: z.string().min(1).max(255),
	last_name: z.string().max(100).nullable(),
	phone_no: z.string().min(1).max(30),
});
export type PetApiListOwnerSummary = z.infer<
	typeof petApiListOwnerSummarySchema
>;

export const petApiListItemSchema = z.object({
	id: z.int().positive(),
	pet_name: z.string().min(1).max(PET_NAME_MAX_LENGTH),
	pet_code: petApiCodeSchema,
	species_code: z.string().min(1).max(PET_SPECIES_CODE_MAX_LENGTH),
	breed_code: z.string().max(PET_BREED_CODE_MAX_LENGTH).nullable(),
	date_of_birth: z.iso.date().nullable(),
	is_estimated_date_of_birth: z.boolean().optional().default(false),
	latest_weight_kg: z.number().positive().max(PET_MAX_WEIGHT_KG).nullable(),
	reproductive_status: petReproductiveStatusSchema,
	status: petStatusSchema,
	created_at: z.iso.datetime({ offset: true }),
	owner: petApiListOwnerSummarySchema,
});
export type PetApiListItem = z.infer<typeof petApiListItemSchema>;

export const petApiListResponseSchema = z.object({
	page: z.int().min(1),
	limit: z.int().min(1).max(100),
	total_items: z.int().min(0),
	total_pages: z.int().min(0),
	has_next: z.boolean(),
	has_prev: z.boolean(),
	data: z.array(petApiListItemSchema),
});
export type PetApiListResponse = z.infer<typeof petApiListResponseSchema>;

export const petApiDetailOwnerAddressSchema = z.object({
	id: z.int().positive(),
	address_line: z.string().min(1).max(255),
	subdistrict: z.string().min(1).max(100),
	district: z.string().min(1).max(100),
	province: z.string().min(1).max(100),
	postal_code: z.string().min(1).max(10),
});
export type PetApiDetailOwnerAddress = z.infer<
	typeof petApiDetailOwnerAddressSchema
>;

export const petApiDetailOwnerSummarySchema = z.object({
	id: z.int().positive(),
	type: ownerTypeSchema,
	prefix: ownerPrefixSchema,
	first_name: z.string().min(1).max(255),
	last_name: z.string().max(100).nullable(),
	owner_code: z.string().min(1).max(30),
	phone_no: z.string().min(1).max(30),
	line_id: z.string().max(100).nullable(),
	email: z.email().max(255).nullable(),
	residential_address: petApiDetailOwnerAddressSchema.nullable(),
});
export type PetApiDetailOwnerSummary = z.infer<
	typeof petApiDetailOwnerSummarySchema
>;

export const petApiDetailResponseSchema = z.object({
	id: z.int().positive(),
	pet_name: z.string().min(1).max(PET_NAME_MAX_LENGTH),
	pet_code: petApiCodeSchema,
	species_id: z.int().positive(),
	species_code: z.string().min(1).max(PET_SPECIES_CODE_MAX_LENGTH),
	species_group: petSpeciesGroupSchema,
	breed_id: z.int().positive().nullable(),
	breed_code: z.string().max(PET_BREED_CODE_MAX_LENGTH).nullable(),
	sex: petSexSchema,
	date_of_birth: z.iso.date().nullable(),
	is_estimated_date_of_birth: z.boolean().optional().default(false),
	reproductive_status: petReproductiveStatusSchema,
	color: z.string().max(PET_COLOR_MAX_LENGTH).nullable(),
	temperament: petTemperamentSchema,
	status: petStatusSchema,
	microchip_number: petApiMicrochipSchema,
	initial_allergy_history: z.string().nullable(),
	initial_medical_history: z.string().nullable(),
	registration_weight_kg: z
		.number()
		.positive()
		.max(PET_MAX_WEIGHT_KG)
		.nullable(),
	latest_weight_kg: z.number().positive().max(PET_MAX_WEIGHT_KG).nullable(),
	created_at: z.iso.datetime({ offset: true }),
	updated_at: z.iso.datetime({ offset: true }),
	owner: petApiDetailOwnerSummarySchema,
});
export type PetApiDetailResponse = z.infer<typeof petApiDetailResponseSchema>;

const petApiCommonWriteFields = {
	owner_id: z.int().positive(),
	name: z.string().min(1).max(PET_NAME_MAX_LENGTH),
	species_id: z.int().positive(),
	breed_id: z.int().positive().nullable(),
	sex: petSexSchema,
	reproductive_status: petReproductiveStatusSchema,
	date_of_birth: z.iso.date().nullable(),
	is_estimated_date_of_birth: z.boolean(),
	color: z.string().max(PET_COLOR_MAX_LENGTH).nullable(),
	temperament: petTemperamentSchema,
	microchip_number: petApiMicrochipSchema,
};

export const petApiRegisterRequestSchema = z.strictObject({
	...petApiCommonWriteFields,
	initial_allergy_history: z.string().nullable(),
	initial_medical_history: z.string().nullable(),
	registration_weight_kg: z
		.number()
		.positive()
		.max(PET_MAX_WEIGHT_KG)
		.nullable(),
});
export type PetApiRegisterRequest = z.infer<typeof petApiRegisterRequestSchema>;

export const petApiUpdateRequestSchema = z.strictObject(
	petApiCommonWriteFields,
);
export type PetApiUpdateRequest = z.infer<typeof petApiUpdateRequestSchema>;

export const petApiPatchStatusRequestSchema = z.strictObject({
	status: petStatusSchema,
});
export type PetApiPatchStatusRequest = z.infer<
	typeof petApiPatchStatusRequestSchema
>;

export const petApiWeightItemSchema = z.object({
	id: z.int().positive(),
	weight_kg: z.number().positive().max(PET_MAX_WEIGHT_KG),
	measured_at: z.iso.datetime({ offset: true }),
	created_at: z.iso.datetime({ offset: true }),
});
export type PetApiWeightItem = z.infer<typeof petApiWeightItemSchema>;

export const petApiWeightListResponseSchema = z.object({
	weights: z.array(petApiWeightItemSchema),
});
export type PetApiWeightListResponse = z.infer<
	typeof petApiWeightListResponseSchema
>;

export const petApiRecordWeightRequestSchema = z.strictObject({
	new_weight_kg: z.number().positive().max(PET_MAX_WEIGHT_KG),
	measured_at: z.iso.datetime({ offset: true }).optional(),
});
export type PetApiRecordWeightRequest = z.infer<
	typeof petApiRecordWeightRequestSchema
>;
