import { z } from "zod";
import { coreSpeciesGroupSchema } from "../core.schema";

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
