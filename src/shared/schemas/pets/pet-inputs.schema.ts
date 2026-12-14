import { z } from "zod";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import {
	PET_BREED_CODE_MAX_LENGTH,
	PET_COLOR_MAX_LENGTH,
	PET_MAX_WEIGHT_KG,
	PET_NAME_MAX_LENGTH,
	PET_SPECIES_CODE_MAX_LENGTH,
	petReproductiveStatusSchema,
	petSexSchema,
	petSortOrderSchema,
	petStatusSchema,
	petTemperamentSchema,
} from "./pet-enums.schema";

export const petIdParamSchema = z.object({
	petId: z.coerce.number<number | string>().int().positive(),
});
export type PetIdParam = z.infer<typeof petIdParamSchema>;

export const speciesIdParamSchema = z.object({
	speciesId: z.coerce.number<number | string>().int().positive(),
});
export type SpeciesIdParam = z.infer<typeof speciesIdParamSchema>;

export const createPetSpeciesInputSchema = z.object({
	speciesCode: z.string().trim().min(1).max(PET_SPECIES_CODE_MAX_LENGTH),
});
export type CreatePetSpeciesInput = z.infer<typeof createPetSpeciesInputSchema>;

export const createPetBreedInputSchema = z.object({
	speciesId: z.int().positive(),
	breedCode: z.string().trim().min(1).max(PET_BREED_CODE_MAX_LENGTH),
});
export type CreatePetBreedInput = z.infer<typeof createPetBreedInputSchema>;

export const petsSearchParamsSchema = z.object({
	page: z.coerce.number<number | string>().int().min(1).default(1),
	limit: z.coerce.number<number | string>().int().min(1).max(100).default(10),
	search: z.string().trim().max(255).optional(),
	ownerId: z.coerce.number<number | string>().int().positive().optional(),
	sort: petSortOrderSchema,
});
export type PetsSearchParams = z.infer<typeof petsSearchParamsSchema>;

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
