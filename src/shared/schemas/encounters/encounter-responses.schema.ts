import { z } from "zod";
import { coreSpeciesGroupSchema } from "#/shared/schemas/core/core-enums.schema";
import {
	OWNER_CODE_MAX_LENGTH,
	ownerRegistrationCompletenessSchema,
} from "#/shared/schemas/owners/owner-enums.schema";
import { createPaginatedResultSchema } from "#/shared/schemas/pagination.schema";
import {
	PET_CODE_MAX_LENGTH,
	PET_NAME_MAX_LENGTH,
	petAllergyAssessmentStatusSchema,
	petConditionAssessmentStatusSchema,
	petStatusSchema,
} from "#/shared/schemas/pets/pet-enums.schema";
import { petDemographicsSchema } from "#/shared/schemas/pets/pet-responses.schema";
import { pharmacyProductCategorySchema } from "#/shared/schemas/pharmacy/pharmacy-enums.schema";
import { queueNumberSchema } from "#/shared/schemas/queues/queue-enums.schema";
import {
	encounterAmendmentTargetSectionSchema,
	encounterDiagnosisTypeSchema,
	encounterDocumentTypeSchema,
	encounterInClinicMedicationStatusSchema,
	encounterMucousMembraneSchema,
	encounterNumberSchema,
	encounterPrescriptionItemStatusSchema,
	encounterPrescriptionStatusSchema,
	encounterServiceChargeSourceSchema,
	encounterStatusSchema,
	encounterTypeSchema,
	medicalDocumentNumberSchema,
	prescriptionNumberSchema,
} from "./encounter-enums.schema";
import {
	ENCOUNTER_CANCELLATION_REASON_MAX_LENGTH,
	ENCOUNTER_CHIEF_COMPLAINT_MAX_LENGTH,
	ENCOUNTER_DOSAGE_INSTRUCTION_MAX_LENGTH,
	ENCOUNTER_FREQUENCY_MAX_LENGTH,
	ENCOUNTER_IN_CLINIC_MED_NOTES_MAX_LENGTH,
	ENCOUNTER_PRESCRIPTION_CANCEL_REASON_MAX_LENGTH,
	ENCOUNTER_PRESCRIPTION_NOTES_MAX_LENGTH,
	ENCOUNTER_SERVICE_CHARGE_NOTES_MAX_LENGTH,
} from "./encounter-inputs.schema";

export const encounterVetSummarySchema = z.object({
	veterinarianId: z.int().positive(),
	fullName: z.string().trim().min(1).max(200),
	shortName: z.string().trim().min(1).max(100),
});
export type EncounterVetSummaryDto = z.infer<typeof encounterVetSummarySchema>;

export const encounterListItemSchema = z.object({
	encounterId: z.int().positive(),
	encounterNumber: encounterNumberSchema,
	queueEntryId: z.int().positive().nullable(),
	queueDate: z.string().nullable(),
	queueNumber: queueNumberSchema.nullable(),
	queueSequenceNumber: z.int().positive().nullable(),
	appointmentId: z.int().positive().nullable(),
	petId: z.int().positive(),
	petCode: z.string().trim().min(1).max(PET_CODE_MAX_LENGTH),
	petName: z.string().trim().min(1).max(PET_NAME_MAX_LENGTH),
	speciesName: z.string().trim().min(1).max(100),
	speciesGroup: coreSpeciesGroupSchema,
	breedName: z.string().trim().min(1).max(150),
	petStatus: petStatusSchema,
	ownerId: z.int().positive(),
	ownerCode: z.string().trim().min(1).max(OWNER_CODE_MAX_LENGTH),
	ownerName: z.string().trim().min(1).max(255),
	ownerPhone: z.string().trim().max(30).nullable(),
	ownerIsJuristic: z.boolean(),
	registrationCompleteness: ownerRegistrationCompletenessSchema,
	veterinarianId: z.int().positive(),
	veterinarianName: z.string().trim().min(1).max(255),
	encounterType: encounterTypeSchema,
	isEmergency: z.boolean(),
	chiefComplaint: z
		.string()
		.trim()
		.max(ENCOUNTER_CHIEF_COMPLAINT_MAX_LENGTH)
		.nullable(),
	allergyAssessmentStatus: petAllergyAssessmentStatusSchema,
	conditionAssessmentStatus: petConditionAssessmentStatusSchema,
	encounterStatus: encounterStatusSchema,
	startedAt: z.string(),
	closedAt: z.string().nullable(),
	closedByName: z.string().trim().max(255).nullable(),
	cancellationReason: z
		.string()
		.trim()
		.max(ENCOUNTER_CANCELLATION_REASON_MAX_LENGTH)
		.nullable(),
	updatedAt: z.string(),
});
export type EncounterListItemDto = z.infer<typeof encounterListItemSchema>;

export const encounterSummarySchema = z.object({
	inProgressCount: z.int().nonnegative(),
	waitingResultsCount: z.int().nonnegative(),
	readyForDischargeCount: z.int().nonnegative(),
	closedTodayCount: z.int().nonnegative(),
	referenceTodayIso: z.string(),
});
export type EncounterSummaryResponse = z.infer<typeof encounterSummarySchema>;

export const encounterListResponseSchema = createPaginatedResultSchema(
	encounterListItemSchema,
).extend({
	vets: z.array(encounterVetSummarySchema),
});
export type EncounterListResponse = z.infer<typeof encounterListResponseSchema>;

export const encounterMedicalDocumentSchema = z.object({
	documentId: z.int().positive(),
	documentNumber: medicalDocumentNumberSchema,
	encounterId: z.int().positive(),
	petId: z.int().positive(),
	documentType: encounterDocumentTypeSchema,
	title: z.string().trim().min(1).max(200),
	contentSummary: z.string().trim().min(1),
	issuedByVetName: z.string().trim().min(1).max(255),
	issuedAt: z.string(),
});
export type EncounterMedicalDocumentDto = z.infer<
	typeof encounterMedicalDocumentSchema
>;

export const encounterDocumentsResponseSchema = z.object({
	encounter: encounterListItemSchema,
	documents: z.array(encounterMedicalDocumentSchema),
});
export type EncounterDocumentsResponse = z.infer<
	typeof encounterDocumentsResponseSchema
>;

export const encounterMutationResponseSchema = z.object({
	encounter: encounterListItemSchema,
	summary: encounterSummarySchema,
});
export type EncounterMutationResponse = z.infer<
	typeof encounterMutationResponseSchema
>;

export const encounterWeightSummarySchema = z.object({
	latestWeightKg: z.number().positive().nullable(),
	previousWeightKg: z.number().positive().nullable(),
	deltaKg: z.number().nullable(),
	latestMeasuredAt: z.string().nullable(),
});
export type EncounterWeightSummaryDto = z.infer<
	typeof encounterWeightSummarySchema
>;

export const encounterTabBadgeCountsSchema = z.object({
	safetyRiskCount: z.int().nonnegative(),
	dueVaccineCount: z.int().nonnegative(),
	activeMedicationCount: z.int().nonnegative(),
	pendingDiagnosticCount: z.int().nonnegative(),
	criticalDiagnosticCount: z.int().nonnegative(),
	activeSurgeryCount: z.int().nonnegative(),
	followUpCount: z.int().nonnegative(),
	documentCount: z.int().nonnegative(),
	amendmentCount: z.int().nonnegative(),
});
export type EncounterTabBadgeCountsDto = z.infer<
	typeof encounterTabBadgeCountsSchema
>;

export const encounterCloseReadinessSchema = z.object({
	hasSafetyAssessment: z.boolean(),
	hasVitals: z.boolean(),
	hasSoapContent: z.boolean(),
	hasDiagnosis: z.boolean(),
	pendingLabCount: z.int().nonnegative(),
	activeSurgeryCount: z.int().nonnegative(),
});
export type EncounterCloseReadinessDto = z.infer<
	typeof encounterCloseReadinessSchema
>;

export const encounterVitalSignItemSchema = z.object({
	vitalSignId: z.int().positive(),
	encounterId: z.int().positive(),
	petId: z.int().positive(),
	temperatureC: z.number().positive().nullable(),
	heartRateBpm: z.int().positive().nullable(),
	respiratoryRateBpm: z.int().positive().nullable(),
	mucousMembrane: encounterMucousMembraneSchema.nullable(),
	crtSeconds: z.number().positive().nullable(),
	dehydrationPercent: z.int().nonnegative().nullable(),
	bcsScore: z.int().min(1).max(9).nullable(),
	painScore: z.int().min(0).max(10).nullable(),
	notes: z.string().nullable(),
	measuredAt: z.string(),
	recordedByName: z.string().trim().min(1).max(255),
});
export type EncounterVitalSignItemDto = z.infer<
	typeof encounterVitalSignItemSchema
>;

export const encounterClinicalNoteSchema = z.object({
	clinicalNoteId: z.int().positive(),
	encounterId: z.int().positive(),
	subjective: z.string().nullable(),
	objective: z.string().nullable(),
	assessment: z.string().nullable(),
	plan: z.string().nullable(),
	isSigned: z.boolean(),
	signedAt: z.string().nullable(),
	signedByName: z.string().trim().max(255).nullable(),
	updatedAt: z.string(),
});
export type EncounterClinicalNoteDto = z.infer<
	typeof encounterClinicalNoteSchema
>;

export const encounterDiagnosisItemSchema = z.object({
	diagnosisId: z.int().positive(),
	encounterId: z.int().positive(),
	diagnosisName: z.string().trim().min(1).max(255),
	diagnosisType: encounterDiagnosisTypeSchema,
	isPrimary: z.boolean(),
	notes: z.string().nullable(),
	diagnosedByName: z.string().trim().min(1).max(255),
	createdAt: z.string(),
});
export type EncounterDiagnosisItemDto = z.infer<
	typeof encounterDiagnosisItemSchema
>;

export const encounterClinicalAmendmentItemSchema = z.object({
	amendmentId: z.int().positive(),
	encounterId: z.int().positive(),
	targetSection: encounterAmendmentTargetSectionSchema,
	amendmentReason: z.string().trim().min(1).max(500),
	amendmentContent: z.string().trim().min(1).max(5000),
	amendedByName: z.string().trim().min(1).max(255),
	createdAt: z.string(),
});
export type EncounterClinicalAmendmentItemDto = z.infer<
	typeof encounterClinicalAmendmentItemSchema
>;

export const encounterLinkedServiceChargeSchema = z.object({
	serviceChargeId: z.int().positive(),
	encounterId: z.int().positive(),
	serviceCatalogId: z.int().positive(),
	serviceNameSnapshot: z.string().trim().min(1).max(255),
	unitPriceSnapshot: z.number().nonnegative(),
	quantity: z.number().positive(),
	lineTotal: z.number().nonnegative(),
	linkedVaccineRecordId: z.int().positive().nullable(),
	sourceKind: encounterServiceChargeSourceSchema.default("CLINIC_SERVICE"),
	isBillable: z.boolean(),
	notes: z
		.string()
		.trim()
		.max(ENCOUNTER_SERVICE_CHARGE_NOTES_MAX_LENGTH)
		.nullable()
		.default(null),
	recordedByName: z.string().trim().min(1).max(255),
	createdAt: z.string(),
});
export type EncounterLinkedServiceChargeDto = z.infer<
	typeof encounterLinkedServiceChargeSchema
>;

export const encounterInClinicMedicationSchema = z.object({
	inClinicMedicationId: z.int().positive(),
	encounterId: z.int().positive(),
	petId: z.int().positive(),
	productId: z.int().positive(),
	productNameSnapshot: z.string().trim().min(1).max(255),
	genericNameSnapshot: z.string().trim().max(255).nullable().default(null),
	productCategory: pharmacyProductCategorySchema,
	qtyUsed: z.number().positive(),
	unitNameSnapshot: z.string().trim().min(1).max(50),
	unitPriceSnapshot: z.number().nonnegative(),
	lineTotal: z.number().nonnegative(),
	isBillable: z.boolean(),
	syncStatus: encounterInClinicMedicationStatusSchema.default(
		"PENDING_PHARMACY_SYNC",
	),
	notes: z
		.string()
		.trim()
		.max(ENCOUNTER_IN_CLINIC_MED_NOTES_MAX_LENGTH)
		.nullable()
		.default(null),
	recordedByName: z.string().trim().min(1).max(255),
	createdAt: z.string(),
});
export type EncounterInClinicMedicationDto = z.infer<
	typeof encounterInClinicMedicationSchema
>;

export const encounterPrescriptionItemSchema = z.object({
	prescriptionItemId: z.int().positive(),
	prescriptionId: z.int().positive(),
	productId: z.int().positive(),
	productNameSnapshot: z.string().trim().min(1).max(255),
	genericNameSnapshot: z.string().trim().max(255).nullable().default(null),
	orderedQty: z.number().positive(),
	unitNameSnapshot: z.string().trim().min(1).max(50),
	unitPriceSnapshot: z.number().nonnegative(),
	dosageInstruction: z
		.string()
		.trim()
		.min(1)
		.max(ENCOUNTER_DOSAGE_INSTRUCTION_MAX_LENGTH),
	frequency: z
		.string()
		.trim()
		.max(ENCOUNTER_FREQUENCY_MAX_LENGTH)
		.nullable()
		.default(null),
	durationDays: z.int().positive().nullable().default(null),
	itemStatus: encounterPrescriptionItemStatusSchema.default("PENDING"),
	cancellationReason: z
		.string()
		.trim()
		.max(ENCOUNTER_PRESCRIPTION_CANCEL_REASON_MAX_LENGTH)
		.nullable()
		.default(null),
	notes: z
		.string()
		.trim()
		.max(ENCOUNTER_IN_CLINIC_MED_NOTES_MAX_LENGTH)
		.nullable()
		.default(null),
	createdAt: z.string(),
});
export type EncounterPrescriptionItemDto = z.infer<
	typeof encounterPrescriptionItemSchema
>;

export const encounterPrescriptionSchema = z.object({
	prescriptionId: z.int().positive(),
	prescriptionNumber: prescriptionNumberSchema,
	encounterId: z.int().positive(),
	petId: z.int().positive(),
	prescribedById: z.int().positive(),
	prescribedByName: z.string().trim().min(1).max(255),
	prescribedAt: z.string(),
	prescriptionStatus:
		encounterPrescriptionStatusSchema.default("PENDING_DISPENSE"),
	cancellationReason: z
		.string()
		.trim()
		.max(ENCOUNTER_PRESCRIPTION_CANCEL_REASON_MAX_LENGTH)
		.nullable()
		.default(null),
	notes: z
		.string()
		.trim()
		.max(ENCOUNTER_PRESCRIPTION_NOTES_MAX_LENGTH)
		.nullable()
		.default(null),
	items: z.array(encounterPrescriptionItemSchema).min(1),
});
export type EncounterPrescriptionDto = z.infer<
	typeof encounterPrescriptionSchema
>;

export const petEncounterNavigationTargetSchema = z.object({
	encounterId: z.int().positive().nullable(),
	encounterNumber: encounterNumberSchema.nullable(),
	encounterStatus: encounterStatusSchema.nullable(),
	matchType: z.enum(["CODED_ENCOUNTER", "ACTIVE_ENCOUNTER", "NONE"]),
});
export type PetEncounterNavigationTargetDto = z.infer<
	typeof petEncounterNavigationTargetSchema
>;

export const encounterDetailResponseSchema = z.object({
	encounter: encounterListItemSchema,
	patientDemographics: petDemographicsSchema,
	weightSummary: encounterWeightSummarySchema,
	initialAllergyHistory: z.string().nullable(),
	initialMedicalHistory: z.string().nullable(),
	safetyReviewedAt: z.string().nullable(),
	safetyReviewedByName: z.string().nullable(),
	dischargeInstructions: z.string().nullable(),
	tabCounts: encounterTabBadgeCountsSchema,
	closeReadiness: encounterCloseReadinessSchema,
	availableVets: z.array(encounterVetSummarySchema),
	vitalSigns: z.array(encounterVitalSignItemSchema),
	clinicalNote: encounterClinicalNoteSchema,
	diagnoses: z.array(encounterDiagnosisItemSchema),
	amendments: z.array(encounterClinicalAmendmentItemSchema).default([]),
	vaccineServiceCharges: z
		.array(encounterLinkedServiceChargeSchema)
		.default([]),
	clinicServiceCharges: z.array(encounterLinkedServiceChargeSchema).default([]),
	inClinicMedications: z.array(encounterInClinicMedicationSchema).default([]),
	prescriptions: z.array(encounterPrescriptionSchema).default([]),
});
export type EncounterDetailResponse = z.infer<
	typeof encounterDetailResponseSchema
>;
