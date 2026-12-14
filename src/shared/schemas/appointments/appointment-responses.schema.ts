import { z } from "zod";
import { coreSpeciesGroupSchema } from "#/shared/schemas/core/core-enums.schema";
import {
	employeeCodeSchema,
	employeeRoleSchema,
	employeeStatusSchema,
} from "#/shared/schemas/employees/employee-enums.schema";
import {
	vetApprovedLeaveSchema,
	veterinarianScheduleExceptionSchema,
	vetWorkScheduleSchema,
} from "#/shared/schemas/employees/employee-responses.schema";
import { encounterStatusSchema } from "#/shared/schemas/encounters/encounter-enums.schema";
import {
	acquisitionChannelSchema,
	ownerGenderSchema,
	ownerPrefixSchema,
	ownerRegistrationCompletenessSchema,
	ownerTypeSchema,
} from "#/shared/schemas/owners/owner-enums.schema";
import {
	petStatusSchema,
	petTemperamentSchema,
} from "#/shared/schemas/pets/pet-enums.schema";
import {
	petClinicalSafetySchema,
	petDemographicsSchema,
} from "#/shared/schemas/pets/pet-responses.schema";
import {
	appointmentBookingChannelSchema,
	appointmentBookingStatusSchema,
	appointmentCancellationTypeSchema,
	appointmentConfirmationStatusSchema,
	appointmentFollowUpStatusSchema,
	appointmentFollowUpTypeSchema,
	appointmentNumberSchema,
	appointmentReminderChannelSchema,
	appointmentReminderDeliveryStatusSchema,
	appointmentReminderTypeSchema,
	appointmentTypeSchema,
	legacyQueueEntryTypeSchema,
	legacyQueueNumberSchema,
	legacyQueuePriorityLevelSchema,
	legacyQueueStatusSchema,
	vaccinePlanCategorySchema,
	vaccinePlanStatusSchema,
} from "./appointment-enums.schema";

const legacyQueueLinkedEncounterSchema = z.object({
	encounterNumber: z.string().trim().min(1).max(30),
	encounterStatus: encounterStatusSchema,
	startedAt: z.iso.datetime({ offset: true }),
	closedAt: z.iso.datetime({ offset: true }).nullable(),
});

export const legacyQueueEntryItemSchema = z.object({
	queueEntryId: z.int().positive(),
	queueDate: z.iso.date(),
	queueNumber: legacyQueueNumberSchema,
	sequenceNumber: z.int().positive(),
	entryType: legacyQueueEntryTypeSchema,
	appointmentId: z.int().positive().nullable(),
	appointmentNumber: appointmentNumberSchema.nullable(),
	appointmentType: appointmentTypeSchema.nullable(),
	ownerId: z.int().positive(),
	ownerCode: z.string().trim().min(1).max(30),
	ownerName: z.string().trim().min(1).max(255),
	ownerPhone: z.string().trim().min(1).max(30),
	ownerAppointmentConsent: z.boolean(),
	petId: z.int().positive(),
	petCode: z.string().trim().min(1).max(30),
	petName: z.string().trim().min(1).max(150),
	speciesName: z.string().trim().min(1).max(100),
	speciesGroup: coreSpeciesGroupSchema,
	breedName: z.string().trim().min(1).max(150),
	petStatus: petStatusSchema,
	petDemographics: petDemographicsSchema,
	clinicalSafety: petClinicalSafetySchema,
	registrationCompleteness: ownerRegistrationCompletenessSchema,
	veterinarianId: z.int().positive().nullable(),
	priorityLevel: legacyQueuePriorityLevelSchema,
	visitReason: z.string().trim().max(1000),
	queueStatus: legacyQueueStatusSchema,
	arrivedAt: z.iso.datetime({ offset: true }),
	serviceStartedAt: z.iso.datetime({ offset: true }).nullable(),
	completedAt: z.iso.datetime({ offset: true }).nullable(),
	notes: z.string().nullable(),
	cancellationReason: z.string().nullable(),
	linkedEncounter: legacyQueueLinkedEncounterSchema.nullable(),
	createdAt: z.iso.datetime({ offset: true }),
	updatedAt: z.iso.datetime({ offset: true }),
	createdByName: z.string().trim().min(1),
	updatedByName: z.string().nullable(),
});
export type LegacyAppointmentQueueEntryItemDto = z.infer<
	typeof legacyQueueEntryItemSchema
>;

export const appointmentServiceSnapshotSchema = z.object({
	appointmentServiceId: z.int().positive().optional(),
	serviceCatalogId: z.int().positive(),
	serviceCodeSnapshot: z.string().trim().min(1).max(50),
	serviceNameSnapshot: z.string().trim().min(1).max(200),
	durationMinutes: z.int().positive(),
	notes: z.string().trim().max(500).nullable().optional(),
});
export type AppointmentServiceSnapshotDto = z.infer<
	typeof appointmentServiceSnapshotSchema
>;

export const appointmentItemSchema = z.object({
	appointmentId: z.int().positive(),
	appointmentNumber: appointmentNumberSchema,
	rescheduledFromAppointmentId: z.int().positive().nullable(),
	rescheduledFromAppointmentNumber: appointmentNumberSchema.nullable(),
	rescheduledToAppointmentId: z.int().positive().nullable(),
	rescheduledToAppointmentNumber: appointmentNumberSchema.nullable(),
	ownerId: z.int().positive(),
	ownerCode: z.string().trim().min(1).max(30),
	ownerName: z.string().trim().min(1).max(255),
	ownerPhone: z.string().trim().min(1).max(30),
	ownerLineId: z.string().max(100).nullable(),
	ownerEmail: z.string().max(255).nullable(),
	ownerAppointmentConsent: z.boolean(),
	petId: z.int().positive(),
	petCode: z.string().trim().min(1).max(30),
	petName: z.string().trim().min(1).max(150),
	speciesName: z.string().trim().min(1).max(100),
	speciesGroup: coreSpeciesGroupSchema,
	breedName: z.string().trim().min(1).max(150),
	petAgeLabel: z.string().trim().min(1).max(50),
	petStatus: petStatusSchema,
	petTemperament: petTemperamentSchema,
	appointmentType: appointmentTypeSchema,
	appointmentDate: z.iso.date(),
	scheduledStartAt: z.iso.datetime({ offset: true }),
	scheduledEndAt: z.iso.datetime({ offset: true }),
	veterinarianId: z.int().positive().nullable(),
	appointmentReason: z.string().trim().max(1000),
	bookingChannel: appointmentBookingChannelSchema,
	bookingStatus: appointmentBookingStatusSchema,
	internalNotes: z.string().nullable(),
	confirmationStatus: appointmentConfirmationStatusSchema,
	confirmedAt: z.iso.datetime({ offset: true }).nullable(),
	cancellationType: appointmentCancellationTypeSchema.nullable(),
	cancellationReason: z.string().nullable(),
	cancelledAt: z.iso.datetime({ offset: true }).nullable(),
	cancelledByName: z.string().nullable(),
	noShowMarkedAt: z.iso.datetime({ offset: true }).nullable(),
	noShowNotes: z.string().nullable(),
	services: z.array(appointmentServiceSnapshotSchema),
	linkedQueueEntryId: z.int().positive().nullable(),
	linkedQueueNumber: legacyQueueNumberSchema.nullable(),
	linkedFollowUpId: z.int().positive().nullable(),
	linkedVaccinePlanId: z.int().positive().nullable(),
	createdAt: z.iso.datetime({ offset: true }),
	updatedAt: z.iso.datetime({ offset: true }),
});
export type AppointmentItemDto = z.infer<typeof appointmentItemSchema>;

export const appointmentVetSummarySchema = z.object({
	employeeId: z.int().positive(),
	employeeCode: employeeCodeSchema,
	fullName: z.string().trim().min(1).max(200),
	shortName: z.string().trim().min(1).max(100),
	role: employeeRoleSchema.extract(["VETERINARIAN", "CLINIC_OWNER"]),
	specialty: z.string().trim().max(150),
	status: employeeStatusSchema,
});
export type AppointmentVetSummaryDto = z.infer<
	typeof appointmentVetSummarySchema
>;

export const appointmentDirectoryOwnerSchema = z.object({
	ownerId: z.int().positive(),
	ownerCode: z.string().trim().min(1).max(30),
	ownerType: ownerTypeSchema,
	prefix: ownerPrefixSchema,
	firstName: z.string().trim().min(1).max(255),
	lastName: z.string().trim().max(255).nullable(),
	displayName: z.string().trim().min(1).max(255),
	phoneNumber: z.string().trim().min(1).max(30),
	taxId: z.string().trim().max(13).nullable(),
	dateOfBirth: z.iso.date().nullable(),
	gender: ownerGenderSchema.nullable(),
	lineId: z.string().max(100).nullable(),
	email: z.string().max(255).nullable(),
	acquisitionChannel: acquisitionChannelSchema,
	hasResidentialAddress: z.boolean(),
	hasBillingAddress: z.boolean(),
	appointmentConsent: z.boolean(),
	privacyPolicyConsent: z.boolean(),
	registrationCompleteness: ownerRegistrationCompletenessSchema,
});
export type AppointmentDirectoryOwnerDto = z.infer<
	typeof appointmentDirectoryOwnerSchema
>;

export const appointmentDirectoryPetSchema = z.object({
	petId: z.int().positive(),
	petCode: z.string().trim().min(1).max(30),
	ownerId: z.int().positive(),
	petName: z.string().trim().min(1).max(150),
	speciesName: z.string().trim().min(1).max(100),
	speciesGroup: coreSpeciesGroupSchema,
	breedName: z.string().trim().min(1).max(150),
	ageLabel: z.string().trim().min(1).max(50),
	status: petStatusSchema,
	demographics: petDemographicsSchema,
	clinicalSafety: petClinicalSafetySchema,
	registrationCompleteness: ownerRegistrationCompletenessSchema,
});
export type AppointmentDirectoryPetDto = z.infer<
	typeof appointmentDirectoryPetSchema
>;

export const appointmentReminderItemSchema = z.object({
	reminderId: z.int().positive(),
	appointmentId: z.int().positive(),
	ownerId: z.int().positive(),
	reminderType: appointmentReminderTypeSchema,
	channel: appointmentReminderChannelSchema,
	recipient: z.string().trim().min(1).max(255),
	messageContent: z.string().trim().min(1),
	scheduledAt: z.iso.datetime({ offset: true }),
	sentAt: z.iso.datetime({ offset: true }).nullable(),
	deliveryStatus: appointmentReminderDeliveryStatusSchema,
	sentByName: z.string().nullable(),
	lastError: z.string().nullable(),
	createdAt: z.iso.datetime({ offset: true }),
});
export type AppointmentReminderItemDto = z.infer<
	typeof appointmentReminderItemSchema
>;

export const recallFollowUpItemSchema = z.object({
	followUpId: z.int().positive(),
	encounterId: z.int().positive(),
	encounterNumber: z.string().trim().min(1).max(30),
	petId: z.int().positive(),
	petCode: z.string().trim().min(1).max(30),
	petName: z.string().trim().min(1).max(150),
	speciesName: z.string().trim().min(1).max(100),
	speciesGroup: coreSpeciesGroupSchema,
	breedName: z.string().trim().min(1).max(150),
	petStatus: petStatusSchema,
	ownerId: z.int().positive(),
	ownerName: z.string().trim().min(1).max(255),
	ownerPhone: z.string().trim().min(1).max(30),
	ownerAppointmentConsent: z.boolean(),
	veterinarianId: z.int().positive().nullable(),
	followUpType: appointmentFollowUpTypeSchema,
	recommendedDate: z.iso.date(),
	reason: z.string().trim().min(1),
	linkedAppointmentId: z.int().positive().nullable(),
	linkedAppointmentNumber: appointmentNumberSchema.nullable(),
	status: appointmentFollowUpStatusSchema,
	contactLogNotes: z.string().nullable(),
	createdByName: z.string().trim().min(1),
	createdAt: z.iso.datetime({ offset: true }),
});
export type RecallFollowUpItemDto = z.infer<typeof recallFollowUpItemSchema>;

export const recallVaccinePlanItemSchema = z.object({
	vaccinationPlanId: z.int().positive(),
	petId: z.int().positive(),
	petCode: z.string().trim().min(1).max(30),
	petName: z.string().trim().min(1).max(150),
	speciesName: z.string().trim().min(1).max(100),
	speciesGroup: coreSpeciesGroupSchema,
	breedName: z.string().trim().min(1).max(150),
	petStatus: petStatusSchema,
	ownerId: z.int().positive(),
	ownerName: z.string().trim().min(1).max(255),
	ownerPhone: z.string().trim().min(1).max(30),
	ownerAppointmentConsent: z.boolean(),
	category: vaccinePlanCategorySchema,
	itemName: z.string().trim().min(1).max(200),
	doseSequence: z.string().nullable(),
	targetDiseases: z.string().trim().min(1).max(255),
	plannedDueDate: z.iso.date(),
	earliestValidDate: z.iso.date().nullable(),
	latestValidDate: z.iso.date().nullable(),
	planStatus: vaccinePlanStatusSchema,
	linkedAppointmentId: z.int().positive().nullable(),
	linkedAppointmentNumber: appointmentNumberSchema.nullable(),
	skipOrCancelReason: z.string().nullable(),
	contactLogNotes: z.string().nullable(),
	plannedByName: z.string().trim().min(1),
});
export type RecallVaccinePlanItemDto = z.infer<
	typeof recallVaccinePlanItemSchema
>;

export const appointmentWorkspaceSnapshotSchema = z.object({
	referenceTodayIso: z.iso.date(),
	vets: z.array(appointmentVetSummarySchema),
	workSchedules: z.array(vetWorkScheduleSchema),
	approvedLeaves: z.array(vetApprovedLeaveSchema),
	scheduleExceptions: z.array(veterinarianScheduleExceptionSchema),
	owners: z.array(appointmentDirectoryOwnerSchema),
	pets: z.array(appointmentDirectoryPetSchema),
	appointments: z.array(appointmentItemSchema),
	reminders: z.array(appointmentReminderItemSchema),
	queueEntries: z.array(legacyQueueEntryItemSchema),
	followUps: z.array(recallFollowUpItemSchema),
	vaccinePlans: z.array(recallVaccinePlanItemSchema),
});
export type AppointmentWorkspaceSnapshotDto = z.infer<
	typeof appointmentWorkspaceSnapshotSchema
>;
