import { z } from "zod";
import {
	ownerPrefixSchema,
	ownerTypeSchema,
} from "../owners/owner-enums.schema";
import { ownerSummaryAddressSchema } from "../owners/owner-responses.schema";
import {
	PET_BREED_CODE_MAX_LENGTH,
	PET_COLOR_MAX_LENGTH,
	PET_MAX_WEIGHT_KG,
	PET_NAME_MAX_LENGTH,
	PET_SPECIES_CODE_MAX_LENGTH,
	petAdministrationRouteSchema,
	petAllergyAssessmentStatusSchema,
	petAllergySeveritySchema,
	petAllergyTypeSchema,
	petAllergyVerificationStatusSchema,
	petChronicConditionSeveritySchema,
	petChronicConditionStatusSchema,
	petClinicalDataSourceSchema,
	petClinicalRecordStatusSchema,
	petCodeSchema,
	petConditionAssessmentStatusSchema,
	petMedicalAlertCategorySchema,
	petMedicalAlertSeveritySchema,
	petPreventiveCategorySchema,
	petReproductiveStatusSchema,
	petSexSchema,
	petSpeciesGroupSchema,
	petStatusSchema,
	petTemperamentSchema,
	petVaccinationSourceSchema,
	petVaccineCategorySchema,
	petVaccinePlanStatusSchema,
	petVaccineVerificationStatusSchema,
} from "./pet-enums.schema";

export const createdPetResourceSchema = z.object({
	id: z.int().positive(),
});
export type CreatedPetResourceResponse = z.infer<
	typeof createdPetResourceSchema
>;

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

export const vaccineSafetyAlertSchema = z.object({
	alertId: z.int().positive(),
	type: z.enum(["VACCINE_ALLERGY", "ADVERSE_REACTION"]),
	vaccineName: z.string().min(1),
	reactionSummary: z.string().min(1),
	severity: z.enum(["MILD", "MODERATE", "SEVERE"]),
	verificationStatus: z.enum(["CONFIRMED", "SUSPECTED"]),
	recordedDate: z.iso.date(),
});
export type VaccineSafetyAlertDto = z.infer<typeof vaccineSafetyAlertSchema>;

export const petLinkedAppointmentSchema = z.object({
	appointmentId: z.int().positive(),
	appointmentCode: z.string().min(1),
	scheduledAt: z.iso.datetime({ offset: true }),
});
export type PetLinkedAppointmentDto = z.infer<
	typeof petLinkedAppointmentSchema
>;

export const petVaccinePlanSchema = z.object({
	planId: z.int().positive(),
	category: petPreventiveCategorySchema,
	itemName: z.string().min(1),
	doseSequence: z.string().nullable(),
	targetDiseases: z.string().min(1),
	plannedDueDate: z.iso.date(),
	earliestValidDate: z.iso.date().nullable(),
	latestValidDate: z.iso.date().nullable(),
	planStatus: petVaccinePlanStatusSchema,
	plannedByName: z.string().min(1),
	skipOrCancelReason: z.string().nullable(),
	fulfilledRecordId: z.int().positive().nullable().default(null),
	productId: z.int().positive().nullable().default(null),
	productNameSnapshot: z.string().nullable().default(null),
	linkedAppointment: petLinkedAppointmentSchema.nullable(),
});
export type PetVaccinePlanDto = z.infer<typeof petVaccinePlanSchema>;

export const vaccineAttachmentSchema = z.object({
	attachmentId: z.int().positive(),
	fileName: z.string().min(1),
	fileSizeLabel: z.string().min(1),
	uploadedAt: z.iso.date(),
});
export type VaccineAttachmentDto = z.infer<typeof vaccineAttachmentSchema>;

export const petVaccineHistorySchema = z.object({
	recordId: z.int().positive(),
	category: petPreventiveCategorySchema,
	itemName: z.string().min(1),
	vaccineCategory: petVaccineCategorySchema.nullable(),
	targetDiseases: z.string().min(1),
	administeredDate: z.iso.date(),
	administeredAt: z.iso.datetime({ offset: true }).nullable(),
	source: petVaccinationSourceSchema,
	verificationStatus: petVaccineVerificationStatusSchema,
	nextDueDate: z.iso.date().nullable(),
	adverseReactionObserved: z.boolean(),
	adverseReactionSummary: z.string().nullable(),
	lotNumber: z.string().nullable(),
	expiryDate: z.iso.date().nullable(),
	manufacturer: z.string().nullable(),
	doseVolume: z.string().nullable(),
	route: petAdministrationRouteSchema.nullable(),
	injectionSite: z.string().nullable(),
	administeredByName: z.string().nullable(),
	responsibleVetName: z.string().nullable(),
	externalClinicName: z.string().nullable(),
	externalVetName: z.string().nullable(),
	encounterCode: z.string().nullable(),
	productId: z.int().positive().nullable().default(null),
	lotId: z.int().positive().nullable().default(null),
	dispensingItemId: z.int().positive().nullable().default(null),
	dispensingNumber: z.string().nullable().default(null),
	dispensedQty: z.number().positive().nullable().default(null),
	dispensedUnit: z.string().nullable().default(null),
	serviceCatalogId: z.int().positive().nullable().default(null),
	serviceNameSnapshot: z.string().nullable().default(null),
	unitPriceSnapshot: z.number().nonnegative().nullable().default(null),
	notes: z.string().nullable(),
	attachments: z.array(vaccineAttachmentSchema),
});
export type PetVaccineHistoryDto = z.infer<typeof petVaccineHistorySchema>;

export const petVaccineBookResponseSchema = z.object({
	petId: z.int().positive(),
	petStatus: petClinicalRecordStatusSchema,
	referenceDate: z.iso.date(),
	safetyAlerts: z.array(vaccineSafetyAlertSchema),
	plans: z.array(petVaccinePlanSchema),
	history: z.array(petVaccineHistorySchema),
	overduePlanCount: z.int().min(0),
	duePlanCount: z.int().min(0),
	urgentPlanCount: z.int().min(0),
	hasOverduePlan: z.boolean(),
});
export type PetVaccineBookResponse = z.infer<
	typeof petVaccineBookResponseSchema
>;

export const petMedicalAlertSchema = z.object({
	alertId: z.int().positive(),
	category: petMedicalAlertCategorySchema,
	title: z.string().min(1),
	description: z.string().min(1),
	severity: petMedicalAlertSeveritySchema,
	effectiveFrom: z.iso.date(),
	encounterCode: z.string().nullable(),
	isActive: z.boolean().default(true),
	deactivatedAt: z.iso.date().nullable().default(null),
	deactivatedByName: z.string().nullable().default(null),
	deactivationReason: z.string().nullable().default(null),
});
export type PetMedicalAlertDto = z.infer<typeof petMedicalAlertSchema>;

export const petAllergySchema = z.object({
	allergyId: z.int().positive(),
	allergyType: petAllergyTypeSchema,
	allergenName: z.string().min(1),
	productId: z.int().positive().nullable().default(null),
	relatedProductName: z.string().nullable(),
	reactionDescription: z.string().min(1),
	severity: petAllergySeveritySchema,
	dataSource: petClinicalDataSourceSchema,
	verificationStatus: petAllergyVerificationStatusSchema,
	identifiedDate: z.iso.date().nullable(),
	recordedByName: z.string().min(1),
	verifiedByName: z.string().nullable(),
	verifiedAt: z.iso.date().nullable(),
	refutedOrResolvedReason: z.string().nullable(),
	encounterCode: z.string().nullable(),
	notes: z.string().nullable(),
});
export type PetAllergyDto = z.infer<typeof petAllergySchema>;

export const petChronicConditionSchema = z.object({
	conditionId: z.int().positive(),
	conditionName: z.string().min(1),
	severity: petChronicConditionSeveritySchema,
	conditionStatus: petChronicConditionStatusSchema,
	dataSource: petClinicalDataSourceSchema,
	diagnosedDate: z.iso.date().nullable(),
	diagnosedByStaffId: z.int().positive().nullable().default(null),
	diagnosedByName: z.string().nullable(),
	externalClinicName: z.string().nullable(),
	managementNotes: z.string().min(1),
	recordedByName: z.string().min(1),
	encounterCode: z.string().nullable(),
	resolvedReason: z.string().nullable(),
});
export type PetChronicConditionDto = z.infer<typeof petChronicConditionSchema>;

export const petAllergyRecordsResponseSchema = z.object({
	petId: z.int().positive(),
	petStatus: petClinicalRecordStatusSchema,
	allergyAssessmentStatus: petAllergyAssessmentStatusSchema,
	conditionAssessmentStatus: petConditionAssessmentStatusSchema,
	lastReviewedAt: z.iso.date().nullable(),
	lastReviewedByName: z.string().nullable(),
	medicalAlerts: z.array(petMedicalAlertSchema),
	allergies: z.array(petAllergySchema),
	chronicConditions: z.array(petChronicConditionSchema),
});
export type PetAllergyRecordsResponse = z.infer<
	typeof petAllergyRecordsResponseSchema
>;
