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
	"SURGERY_RECORD",
	"OTHER",
]);
export type EncounterAmendmentTargetSectionDto = z.infer<
	typeof encounterAmendmentTargetSectionSchema
>;

export const PRESCRIPTION_NUMBER_MAX_LENGTH = 30;
export const PRESCRIPTION_NUMBER_PATTERN = /^RX-[0-9]{6}-[A-Z]{2}[0-9]{4,}$/;

export const prescriptionNumberSchema = z
	.string()
	.trim()
	.max(PRESCRIPTION_NUMBER_MAX_LENGTH)
	.regex(PRESCRIPTION_NUMBER_PATTERN);
export type PrescriptionNumberDto = z.infer<typeof prescriptionNumberSchema>;

export const encounterPrescriptionStatusSchema = z.enum([
	"PENDING_DISPENSE",
	"PARTIALLY_DISPENSED",
	"DISPENSED",
	"CANCELLED",
]);
export type EncounterPrescriptionStatusDto = z.infer<
	typeof encounterPrescriptionStatusSchema
>;

export const encounterPrescriptionItemStatusSchema = z.enum([
	"PENDING",
	"PARTIALLY_DISPENSED",
	"DISPENSED",
	"CANCELLED",
]);
export type EncounterPrescriptionItemStatusDto = z.infer<
	typeof encounterPrescriptionItemStatusSchema
>;

export const encounterInClinicMedicationStatusSchema = z.enum([
	"PENDING_PHARMACY_SYNC",
	"STOCK_DEDUCTED",
	"CANCELLED",
]);
export type EncounterInClinicMedicationStatusDto = z.infer<
	typeof encounterInClinicMedicationStatusSchema
>;

export const encounterServiceChargeSourceSchema = z.enum([
	"VACCINATION",
	"CLINIC_SERVICE",
	"SURGERY_RECORD",
]);
export type EncounterServiceChargeSourceDto = z.infer<
	typeof encounterServiceChargeSourceSchema
>;

export const DIAGNOSTIC_ORDER_NUMBER_MAX_LENGTH = 30;
export const DIAGNOSTIC_ORDER_NUMBER_PATTERN =
	/^LAB-[0-9]{6}-[A-Z]{2}[0-9]{4,}$/;

export const diagnosticOrderNumberSchema = z
	.string()
	.trim()
	.max(DIAGNOSTIC_ORDER_NUMBER_MAX_LENGTH)
	.regex(DIAGNOSTIC_ORDER_NUMBER_PATTERN);
export type DiagnosticOrderNumberDto = z.infer<
	typeof diagnosticOrderNumberSchema
>;

export const diagnosticTypeSchema = z.enum([
	"HEMATOLOGY",
	"BLOOD_CHEMISTRY",
	"URINALYSIS",
	"FECAL",
	"CYTOLOGY_SKIN",
	"TEST_KIT",
	"XRAY",
	"ULTRASOUND",
	"OTHER",
]);
export type DiagnosticTypeDto = z.infer<typeof diagnosticTypeSchema>;

export const diagnosticExecutionModeSchema = z.enum(["IN_HOUSE", "OUTSOURCED"]);
export type DiagnosticExecutionModeDto = z.infer<
	typeof diagnosticExecutionModeSchema
>;

export const diagnosticCatalogStatusSchema = z.enum(["ACTIVE", "INACTIVE"]);
export type DiagnosticCatalogStatusDto = z.infer<
	typeof diagnosticCatalogStatusSchema
>;

export const diagnosticOrderStatusSchema = z.enum([
	"ORDERED",
	"SPECIMEN_COLLECTED",
	"IN_PROGRESS",
	"RESULT_READY",
	"REVIEWED",
	"CANCELLED",
]);
export type DiagnosticOrderStatusDto = z.infer<
	typeof diagnosticOrderStatusSchema
>;

export const diagnosticAbnormalFlagSchema = z.enum([
	"NORMAL",
	"LOW",
	"HIGH",
	"CRITICAL",
	"ABNORMAL",
]);
export type DiagnosticAbnormalFlagDto = z.infer<
	typeof diagnosticAbnormalFlagSchema
>;

export const diagnosticAttachmentMimeTypeSchema = z.enum([
	"application/pdf",
	"image/jpeg",
	"image/png",
]);
export type DiagnosticAttachmentMimeTypeDto = z.infer<
	typeof diagnosticAttachmentMimeTypeSchema
>;

export const TREATMENT_CONSENT_NUMBER_MAX_LENGTH = 30;
export const TREATMENT_CONSENT_NUMBER_PATTERN =
	/^TCN-[0-9]{6}-[A-Z]{2}[0-9]{4,}$/;

export const treatmentConsentNumberSchema = z
	.string()
	.trim()
	.max(TREATMENT_CONSENT_NUMBER_MAX_LENGTH)
	.regex(TREATMENT_CONSENT_NUMBER_PATTERN);
export type TreatmentConsentNumberDto = z.infer<
	typeof treatmentConsentNumberSchema
>;

export const consentRelationshipToPetSchema = z.enum([
	"OWNER",
	"AUTHORIZED_PROXY",
]);
export type ConsentRelationshipToPetDto = z.infer<
	typeof consentRelationshipToPetSchema
>;

export const consentSignatureMimeTypeSchema =
	diagnosticAttachmentMimeTypeSchema;
export type ConsentSignatureMimeTypeDto = DiagnosticAttachmentMimeTypeDto;

export const SURGERY_NUMBER_MAX_LENGTH = 30;
export const SURGERY_NUMBER_PATTERN = /^SUR-[0-9]{6}-[A-Z]{2}[0-9]{4,}$/;

export const surgeryNumberSchema = z
	.string()
	.trim()
	.max(SURGERY_NUMBER_MAX_LENGTH)
	.regex(SURGERY_NUMBER_PATTERN);
export type SurgeryNumberDto = z.infer<typeof surgeryNumberSchema>;

export const surgeryProcedureCategorySchema = z.enum([
	"SURGERY",
	"DENTAL",
	"MINOR_PROCEDURE",
]);
export type SurgeryProcedureCategoryDto = z.infer<
	typeof surgeryProcedureCategorySchema
>;

export const surgeryAnesthesiaTypeSchema = z.enum([
	"GENERAL",
	"LOCAL",
	"SEDATION",
	"NONE",
]);
export type SurgeryAnesthesiaTypeDto = z.infer<
	typeof surgeryAnesthesiaTypeSchema
>;

export const surgeryStatusSchema = z.enum([
	"IN_PROGRESS",
	"IN_RECOVERY",
	"DISCHARGED_HOME",
	"REFERRED",
	"CANCELLED",
]);
export type SurgeryStatusDto = z.infer<typeof surgeryStatusSchema>;

export const anesthesiaMonitoringPhaseSchema = z.enum([
	"PRE_OP",
	"INTRA_OP",
	"RECOVERY",
]);
export type AnesthesiaMonitoringPhaseDto = z.infer<
	typeof anesthesiaMonitoringPhaseSchema
>;
