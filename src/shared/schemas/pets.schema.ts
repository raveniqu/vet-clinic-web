import { z } from "zod";
import { coreSpeciesGroupSchema } from "./core.schema";
import {
	getTodayBangkokIsoDate,
	ownerPrefixSchema,
	ownerSummaryAddressSchema,
	ownerTypeSchema,
} from "./owners.schema";

export const PET_CODE_MAX_LENGTH = 30;
export const PET_CODE_PATTERN = /^PET-[0-9]{6}-[A-Z]{2}[0-9]{4,}$/;
export const PET_NAME_MAX_LENGTH = 150;
export const PET_COLOR_MAX_LENGTH = 50;
export const PET_SPECIES_CODE_MAX_LENGTH = 30;
export const PET_BREED_CODE_MAX_LENGTH = 150;
export const PET_MAX_WEIGHT_KG = 9999.999;

export const petCodeSchema = z
	.string()
	.trim()
	.max(PET_CODE_MAX_LENGTH)
	.regex(PET_CODE_PATTERN);
export type PetCodeDto = z.infer<typeof petCodeSchema>;

export const petSpeciesGroupSchema = coreSpeciesGroupSchema.extract([
	"CANINE",
	"FELINE",
	"EXOTIC",
]);
export type PetSpeciesGroupDto = z.infer<typeof petSpeciesGroupSchema>;

export const petSexSchema = z.enum(["MALE", "FEMALE", "UNKNOWN"]);
export type PetSexDto = z.infer<typeof petSexSchema>;

export const petReproductiveStatusSchema = z.enum([
	"NEUTERED",
	"INTACT",
	"UNKNOWN",
]);
export type PetReproductiveStatusDto = z.infer<
	typeof petReproductiveStatusSchema
>;

export const petTemperamentSchema = z.enum([
	"DOCILE",
	"NERVOUS",
	"AGGRESSIVE",
	"NEEDS_MUZZLE",
]);
export type PetTemperamentDto = z.infer<typeof petTemperamentSchema>;

export const petStatusSchema = z.enum([
	"ACTIVE",
	"INACTIVE",
	"LOST",
	"TRANSFERRED",
	"DECEASED",
]);
export type PetStatusDto = z.infer<typeof petStatusSchema>;

export const petAllergyAssessmentStatusSchema = z.enum([
	"HAS_ALLERGIES",
	"NO_KNOWN_ALLERGIES",
	"UNASSESSED",
]);
export type PetAllergyAssessmentStatusDto = z.infer<
	typeof petAllergyAssessmentStatusSchema
>;

export const petConditionAssessmentStatusSchema = z.enum([
	"HAS_CONDITIONS",
	"NO_KNOWN_CONDITIONS",
	"UNASSESSED",
]);
export type PetConditionAssessmentStatusDto = z.infer<
	typeof petConditionAssessmentStatusSchema
>;

export const petSortOrderSchema = z
	.enum(["id:desc", "id:asc"])
	.default("id:desc");
export type PetSortOrder = z.infer<typeof petSortOrderSchema>;

export const petSpeciesItemSchema = z.object({
	id: z.int().positive(),
	speciesCode: z.string().min(1).max(PET_SPECIES_CODE_MAX_LENGTH),
	createdAt: z.iso.datetime({ offset: true }),
});
export type PetSpeciesItemDto = z.infer<typeof petSpeciesItemSchema>;

export const petSpeciesListResponseSchema = z.object({
	species: z.array(petSpeciesItemSchema),
});
export type PetSpeciesListResponse = z.infer<
	typeof petSpeciesListResponseSchema
>;

export const petIdParamSchema = z.object({
	petId: z.coerce.number<number | string>().int().positive(),
});
export type PetIdParam = z.infer<typeof petIdParamSchema>;

export const speciesIdParamSchema = z.object({
	speciesId: z.coerce.number<number | string>().int().positive(),
});
export type SpeciesIdParam = z.infer<typeof speciesIdParamSchema>;

export const createdPetResourceSchema = z.object({
	id: z.int().positive(),
});
export type CreatedPetResourceResponse = z.infer<
	typeof createdPetResourceSchema
>;

export const createPetSpeciesInputSchema = z.object({
	speciesCode: z.string().trim().min(1).max(PET_SPECIES_CODE_MAX_LENGTH),
});
export type CreatePetSpeciesInput = z.infer<typeof createPetSpeciesInputSchema>;

export const petBreedItemSchema = z.object({
	id: z.int().positive(),
	breedCode: z.string().min(1).max(PET_BREED_CODE_MAX_LENGTH),
	createdAt: z.iso.datetime({ offset: true }),
});
export type PetBreedItemDto = z.infer<typeof petBreedItemSchema>;

export const petBreedListResponseSchema = z.object({
	breeds: z.array(petBreedItemSchema),
});
export type PetBreedListResponse = z.infer<typeof petBreedListResponseSchema>;

export const createPetBreedInputSchema = z.object({
	speciesId: z.int().positive(),
	breedCode: z.string().trim().min(1).max(PET_BREED_CODE_MAX_LENGTH),
});
export type CreatePetBreedInput = z.infer<typeof createPetBreedInputSchema>;

export const petStatisticsResponseSchema = z.object({
	totalPets: z.int().min(0),
	totalDogs: z.int().min(0),
	totalCats: z.int().min(0),
});
export type PetStatisticsResponse = z.infer<typeof petStatisticsResponseSchema>;

export const petListOwnerSummarySchema = z.object({
	ownerId: z.int().positive(),
	prefix: ownerPrefixSchema,
	firstName: z.string().min(1).max(255),
	lastName: z.string().max(100).nullable(),
	phoneNumber: z.string().min(1).max(30),
});
export type PetListOwnerSummaryDto = z.infer<typeof petListOwnerSummarySchema>;

export const petListItemSchema = z.object({
	petId: z.int().positive(),
	petName: z.string().min(1).max(PET_NAME_MAX_LENGTH),
	petCode: petCodeSchema,
	speciesCode: z.string().min(1).max(PET_SPECIES_CODE_MAX_LENGTH),
	breedCode: z.string().max(PET_BREED_CODE_MAX_LENGTH).nullable(),
	dateOfBirth: z.iso.date().nullable(),
	isEstimatedDateOfBirth: z.boolean().default(false),
	latestWeightKg: z.number().positive().max(PET_MAX_WEIGHT_KG).nullable(),
	reproductiveStatus: petReproductiveStatusSchema,
	status: petStatusSchema,
	createdAt: z.iso.datetime({ offset: true }),
	owner: petListOwnerSummarySchema,
});
export type PetListItem = z.infer<typeof petListItemSchema>;

export const petListResponseSchema = z.object({
	page: z.int().min(1),
	limit: z.int().min(1).max(100),
	totalItems: z.int().min(0),
	totalPages: z.int().min(0),
	hasNext: z.boolean(),
	hasPrev: z.boolean(),
	data: z.array(petListItemSchema),
});
export type PetListResponse = z.infer<typeof petListResponseSchema>;

export const petsSearchParamsSchema = z.object({
	page: z.coerce.number<number | string>().int().min(1).default(1),
	limit: z.coerce.number<number | string>().int().min(1).max(100).default(10),
	search: z.string().trim().max(255).optional(),
	ownerId: z.coerce.number<number | string>().int().positive().optional(),
	sort: petSortOrderSchema,
});
export type PetsSearchParams = z.infer<typeof petsSearchParamsSchema>;

export const petDetailOwnerSummarySchema = z.object({
	ownerId: z.int().positive(),
	ownerType: ownerTypeSchema,
	prefix: ownerPrefixSchema,
	firstName: z.string().min(1).max(255),
	lastName: z.string().max(100).nullable(),
	ownerCode: z.string().min(1).max(30),
	phoneNumber: z.string().min(1).max(30),
	lineId: z.string().max(100).nullable(),
	email: z.email().max(255).nullable(),
	residentialAddress: ownerSummaryAddressSchema.nullable(),
});
export type PetDetailOwnerSummaryDto = z.infer<
	typeof petDetailOwnerSummarySchema
>;

export const petDetailResponseSchema = z.object({
	petId: z.int().positive(),
	petName: z.string().min(1).max(PET_NAME_MAX_LENGTH),
	petCode: petCodeSchema,
	speciesId: z.int().positive(),
	speciesCode: z.string().min(1).max(PET_SPECIES_CODE_MAX_LENGTH),
	speciesGroup: petSpeciesGroupSchema,
	breedId: z.int().positive().nullable(),
	breedCode: z.string().max(PET_BREED_CODE_MAX_LENGTH).nullable(),
	sex: petSexSchema,
	dateOfBirth: z.iso.date().nullable(),
	isEstimatedDateOfBirth: z.boolean(),
	reproductiveStatus: petReproductiveStatusSchema,
	color: z.string().max(PET_COLOR_MAX_LENGTH).nullable(),
	temperament: petTemperamentSchema,
	status: petStatusSchema,
	microchipNumber: z
		.string()
		.regex(/^[0-9]{15}$/)
		.nullable(),
	initialAllergyHistory: z.string().nullable(),
	initialMedicalHistory: z.string().nullable(),
	registrationWeightKg: z.number().positive().max(PET_MAX_WEIGHT_KG).nullable(),
	latestWeightKg: z.number().positive().max(PET_MAX_WEIGHT_KG).nullable(),
	createdAt: z.iso.datetime({ offset: true }),
	updatedAt: z.iso.datetime({ offset: true }),
	owner: petDetailOwnerSummarySchema,
});
export type PetDetailResponse = z.infer<typeof petDetailResponseSchema>;

export const petWeightItemSchema = z.object({
	weightId: z.int().positive(),
	weightKg: z.number().positive().max(PET_MAX_WEIGHT_KG),
	measuredAt: z.iso.datetime({ offset: true }),
	createdAt: z.iso.datetime({ offset: true }),
});
export type PetWeightItemDto = z.infer<typeof petWeightItemSchema>;

export const petWeightListResponseSchema = z.object({
	weights: z.array(petWeightItemSchema),
});
export type PetWeightListResponse = z.infer<typeof petWeightListResponseSchema>;

const petWeightValueSchema = z
	.number()
	.positive("Weight must be greater than 0.")
	.max(PET_MAX_WEIGHT_KG, `Weight must not exceed ${PET_MAX_WEIGHT_KG} kg.`)
	.refine(
		(val) => {
			const scaled = Math.round(val * 1000);
			return Math.abs(val * 1000 - scaled) < 1e-6;
		},
		{ message: "Weight may have at most 3 decimal places." },
	);

function trimNullableString(maxLength?: number) {
	const base =
		maxLength === undefined
			? z.string().trim()
			: z.string().trim().max(maxLength);
	return base
		.transform((value) => (value.length === 0 ? null : value))
		.nullable()
		.default(null);
}

const petCommonWriteFields = {
	ownerId: z.int().positive(),
	name: z.string().trim().min(1).max(PET_NAME_MAX_LENGTH),
	speciesId: z.int().positive(),
	breedId: z.int().positive().nullable().default(null),
	sex: petSexSchema,
	reproductiveStatus: petReproductiveStatusSchema,
	dateOfBirth: z.iso
		.date()
		.refine((value) => value <= getTodayBangkokIsoDate(), {
			message: "Date of birth must not be in the future.",
		})
		.nullable()
		.default(null),
	isEstimatedDateOfBirth: z.boolean().default(false),
	color: trimNullableString(PET_COLOR_MAX_LENGTH),
	temperament: petTemperamentSchema,
	microchipNumber: z
		.string()
		.trim()
		.regex(/^[0-9]{15}$/)
		.nullable()
		.default(null),
};

function validateEstimatedDobConsistency(
	value: {
		dateOfBirth: string | null;
		isEstimatedDateOfBirth: boolean;
	},
	ctx: z.RefinementCtx,
): void {
	if (value.dateOfBirth === null && value.isEstimatedDateOfBirth) {
		ctx.addIssue({
			code: "custom",
			message: "isEstimatedDateOfBirth must be false when dateOfBirth is null.",
			path: ["isEstimatedDateOfBirth"],
		});
	}
}

export const registerPetInputSchema = z
	.object({
		...petCommonWriteFields,
		initialAllergyHistory: trimNullableString(),
		initialMedicalHistory: trimNullableString(),
		registrationWeightKg: petWeightValueSchema.nullable().default(null),
	})
	.superRefine(validateEstimatedDobConsistency);
export type RegisterPetInput = z.infer<typeof registerPetInputSchema>;

export const updatePetPayloadSchema = z
	.object(petCommonWriteFields)
	.superRefine(validateEstimatedDobConsistency);
export type UpdatePetPayload = z.infer<typeof updatePetPayloadSchema>;

export const updatePetInputSchema = z.object({
	petId: z.int().positive(),
	payload: updatePetPayloadSchema,
});
export type UpdatePetInput = z.infer<typeof updatePetInputSchema>;

export const patchPetStatusInputSchema = z.object({
	petId: z.int().positive(),
	status: petStatusSchema,
});
export type PatchPetStatusInput = z.infer<typeof patchPetStatusInputSchema>;

export const recordPetWeightInputSchema = z.object({
	petId: z.int().positive(),
	newWeightKg: petWeightValueSchema,
	measuredAt: z.iso.datetime({ offset: true }).nullable().optional(),
});
export type RecordPetWeightInput = z.infer<typeof recordPetWeightInputSchema>;

export const petDemographicsSchema = z.object({
	sex: petSexSchema,
	reproductiveStatus: petReproductiveStatusSchema,
	ageLabel: z.string().trim().min(1).max(50),
	dateOfBirth: z.iso.date().nullable().default(null),
	birthDateIsEstimated: z.boolean().default(false),
	color: z.string().trim().max(100).nullable().default(null),
	initialWeightKg: z.number().positive().nullable().default(null),
	temperament: petTemperamentSchema,
	microchipNumber: z.string().trim().max(30).nullable().default(null),
});
export type PetDemographicsDto = z.infer<typeof petDemographicsSchema>;

export const petClinicalSafetySchema = z.object({
	allergyAssessmentStatus: petAllergyAssessmentStatusSchema,
	allergies: z.array(z.string().trim().min(1)),
	conditionAssessmentStatus: petConditionAssessmentStatusSchema,
	chronicConditions: z.array(z.string().trim().min(1)),
	criticalAlerts: z.array(z.string().trim().min(1)),
});
export type PetClinicalSafetyDto = z.infer<typeof petClinicalSafetySchema>;
