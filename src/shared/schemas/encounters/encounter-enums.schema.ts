import { z } from "zod";

export const ENCOUNTER_NUMBER_MAX_LENGTH = 30;
export const ENCOUNTER_NUMBER_PATTERN = /^ENC-[0-9]{6}-[A-Z]{2}[0-9]{4,}$/;

export const encounterNumberSchema = z
	.string()
	.trim()
	.max(ENCOUNTER_NUMBER_MAX_LENGTH)
	.regex(ENCOUNTER_NUMBER_PATTERN);
export type EncounterNumberDto = z.infer<typeof encounterNumberSchema>;

export const encounterStatusSchema = z.enum([
	"IN_PROGRESS",
	"WAITING_RESULTS",
	"READY_FOR_DISCHARGE",
	"CLOSED",
	"CANCELLED",
]);
export type EncounterStatusDto = z.infer<typeof encounterStatusSchema>;

export const encounterTypeSchema = z.enum([
	"GENERAL_CONSULTATION",
	"HEALTH_CHECK",
	"VACCINATION",
	"FOLLOW_UP",
	"EMERGENCY",
	"PRE_SURGERY_EVAL",
	"SURGERY_PROCEDURE",
	"DENTAL",
	"OTHER",
]);
export type EncounterTypeDto = z.infer<typeof encounterTypeSchema>;

export const encounterDocumentTypeSchema = z.enum([
	"HEALTH_CERTIFICATE",
	"VACCINATION_CERTIFICATE",
	"REFERRAL_LETTER",
	"DISCHARGE_SUMMARY",
	"MEDICAL_REPORT",
]);
export type EncounterDocumentTypeDto = z.infer<
	typeof encounterDocumentTypeSchema
>;

export const MEDICAL_DOCUMENT_NUMBER_MAX_LENGTH = 30;
export const MEDICAL_DOCUMENT_NUMBER_PATTERN =
	/^MED-[0-9]{6}-[A-Z]{2}[0-9]{4,}$/;

export const medicalDocumentNumberSchema = z
	.string()
	.trim()
	.max(MEDICAL_DOCUMENT_NUMBER_MAX_LENGTH)
	.regex(MEDICAL_DOCUMENT_NUMBER_PATTERN);
export type MedicalDocumentNumberDto = z.infer<
	typeof medicalDocumentNumberSchema
>;

export const encounterDetailTabSchema = z.enum([
	"clinical",
	"safety-vaccines",
	"medications",
	"diagnostics",
	"surgery",
	"documents-amendments",
]);
export type EncounterDetailTabDto = z.infer<typeof encounterDetailTabSchema>;

export const encounterDiagnosisTypeSchema = z.enum([
	"PRELIMINARY",
	"DIFFERENTIAL",
	"CONFIRMED",
	"SYMPTOMATIC",
]);
export type EncounterDiagnosisTypeDto = z.infer<
	typeof encounterDiagnosisTypeSchema
>;

export const encounterMucousMembraneSchema = z.enum([
	"PINK",
	"PALE",
	"CYANOTIC",
	"ICTERIC",
	"INJECTED",
]);
export type EncounterMucousMembraneDto = z.infer<
	typeof encounterMucousMembraneSchema
>;

export const encounterAmendmentTargetSectionSchema = z.enum([
	"CLINICAL_NOTE",
	"VITAL_SIGNS",
	"DIAGNOSIS",
	"PRESCRIPTION",
	"OTHER",
]);
export type EncounterAmendmentTargetSectionDto = z.infer<
	typeof encounterAmendmentTargetSectionSchema
>;
