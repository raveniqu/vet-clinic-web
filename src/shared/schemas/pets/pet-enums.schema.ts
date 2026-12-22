import { z } from "zod";
import { coreSpeciesGroupSchema } from "#/shared/schemas/core/core-enums.schema";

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

export const petClinicalRecordStatusSchema = z.enum(["ACTIVE", "DECEASED"]);
export type PetClinicalRecordStatusDto = z.infer<
	typeof petClinicalRecordStatusSchema
>;

export const petPreventiveCategorySchema = z.enum([
	"VACCINE",
	"DEWORMING",
	"PARASITE_CONTROL",
]);
export type PetPreventiveCategoryDto = z.infer<
	typeof petPreventiveCategorySchema
>;

export const petVaccinePlanStatusSchema = z.enum([
	"OVERDUE",
	"DUE",
	"PLANNED",
	"COMPLETED",
	"SKIPPED",
	"CANCELLED",
]);
export type PetVaccinePlanStatusDto = z.infer<
	typeof petVaccinePlanStatusSchema
>;

export const petVaccineCategorySchema = z.enum(["CORE", "NON_CORE"]);
export type PetVaccineCategoryDto = z.infer<typeof petVaccineCategorySchema>;

export const petVaccinationSourceSchema = z.enum([
	"IN_CLINIC",
	"EXTERNAL_CLINIC",
	"OWNER_REPORTED",
]);
export type PetVaccinationSourceDto = z.infer<
	typeof petVaccinationSourceSchema
>;

export const petVaccineVerificationStatusSchema = z.enum([
	"VERIFIED_IN_CLINIC",
	"DOCUMENT_VERIFIED",
	"UNVERIFIED_OWNER_REPORT",
]);
export type PetVaccineVerificationStatusDto = z.infer<
	typeof petVaccineVerificationStatusSchema
>;

export const petAdministrationRouteSchema = z.enum([
	"SUBCUTANEOUS",
	"INTRAMUSCULAR",
	"ORAL",
	"TOPICAL",
	"INTRANASAL",
]);
export type PetAdministrationRouteDto = z.infer<
	typeof petAdministrationRouteSchema
>;

export const petAllergyTypeSchema = z.enum([
	"MEDICATION",
	"VACCINE",
	"FOOD",
	"CHEMICAL",
	"ENVIRONMENTAL",
	"OTHER",
]);
export type PetAllergyTypeDto = z.infer<typeof petAllergyTypeSchema>;

export const petAllergySeveritySchema = z.enum([
	"LIFE_THREATENING",
	"SEVERE",
	"MODERATE",
	"MILD",
	"UNKNOWN",
]);
export type PetAllergySeverityDto = z.infer<typeof petAllergySeveritySchema>;

export const petAllergyVerificationStatusSchema = z.enum([
	"CONFIRMED",
	"SUSPECTED",
	"REFUTED",
	"RESOLVED",
]);
export type PetAllergyVerificationStatusDto = z.infer<
	typeof petAllergyVerificationStatusSchema
>;

export const petClinicalDataSourceSchema = z.enum([
	"CLINICIAN_OBSERVED",
	"TEST_CONFIRMED",
	"EXTERNAL_RECORD",
	"OWNER_REPORTED",
]);
export type PetClinicalDataSourceDto = z.infer<
	typeof petClinicalDataSourceSchema
>;

export const petChronicConditionSeveritySchema = z.enum([
	"SEVERE",
	"MODERATE",
	"MILD",
	"UNKNOWN",
]);
export type PetChronicConditionSeverityDto = z.infer<
	typeof petChronicConditionSeveritySchema
>;

export const petChronicConditionStatusSchema = z.enum([
	"ACTIVE",
	"SUSPECTED",
	"CONTROLLED",
	"IN_REMISSION",
	"RESOLVED",
]);
export type PetChronicConditionStatusDto = z.infer<
	typeof petChronicConditionStatusSchema
>;

export const petMedicalAlertCategorySchema = z.enum([
	"MEDICATION_PRECAUTION",
	"ANESTHESIA_RISK",
	"INFECTIOUS_RISK",
	"HIGH_RISK_PATIENT",
]);
export type PetMedicalAlertCategoryDto = z.infer<
	typeof petMedicalAlertCategorySchema
>;

export const petMedicalAlertSeveritySchema = z.enum([
	"CRITICAL",
	"HIGH",
	"WARNING",
	"INFO",
]);
export type PetMedicalAlertSeverityDto = z.infer<
	typeof petMedicalAlertSeveritySchema
>;
