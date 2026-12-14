import { z } from "zod";
import { coreSpeciesGroupSchema } from "#/shared/schemas/core/core-enums.schema";
import {
	employeeCodeSchema,
	employeeRoleSchema,
	employeeStatusSchema,
} from "#/shared/schemas/employees/employee-enums.schema";
import { veterinarianScheduleExceptionSchema } from "#/shared/schemas/employees/employee-responses.schema";
import {
	petPreventiveCategorySchema,
	petStatusSchema,
	petTemperamentSchema,
} from "#/shared/schemas/pets/pet-enums.schema";
import { queueNumberSchema } from "#/shared/schemas/queues/queue-enums.schema";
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
	vaccinePlanStatusSchema,
} from "./appointment-enums.schema";
import { appointmentServiceInputSchema } from "./appointment-inputs.schema";

export const appointmentServiceSnapshotSchema =
	appointmentServiceInputSchema.extend({
		appointmentServiceId: z.int().positive().optional(),
	});
export type AppointmentServiceSnapshotDto = z.infer<
	typeof appointmentServiceSnapshotSchema
>;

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
	linkedQueueNumber: queueNumberSchema.nullable(),
	linkedFollowUpId: z.int().positive().nullable(),
	linkedVaccinePlanId: z.int().positive().nullable(),
	createdAt: z.iso.datetime({ offset: true }),
	updatedAt: z.iso.datetime({ offset: true }),
	createdByName: z.string().trim().min(1),
	updatedByName: z.string().nullable(),
});
export type AppointmentItemDto = z.infer<typeof appointmentItemSchema>;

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

const recallTargetPartyFieldsSchema = z.object({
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
	linkedAppointmentId: z.int().positive().nullable(),
	linkedAppointmentNumber: appointmentNumberSchema.nullable(),
	contactLogNotes: z.string().nullable(),
});

export const recallFollowUpItemSchema = recallTargetPartyFieldsSchema.extend({
	followUpId: z.int().positive(),
	encounterId: z.int().positive(),
	encounterNumber: z.string().trim().min(1).max(30),
	veterinarianId: z.int().positive().nullable(),
	followUpType: appointmentFollowUpTypeSchema,
	recommendedDate: z.iso.date(),
	reason: z.string().trim().min(1),
	status: appointmentFollowUpStatusSchema,
	createdByName: z.string().trim().min(1),
	createdAt: z.iso.datetime({ offset: true }),
});
export type RecallFollowUpItemDto = z.infer<typeof recallFollowUpItemSchema>;

export const recallVaccinePlanItemSchema = recallTargetPartyFieldsSchema.extend(
	{
		vaccinationPlanId: z.int().positive(),
		category: petPreventiveCategorySchema,
		itemName: z.string().trim().min(1).max(200),
		doseSequence: z.string().nullable(),
		targetDiseases: z.string().trim().min(1).max(255),
		plannedDueDate: z.iso.date(),
		earliestValidDate: z.iso.date().nullable(),
		latestValidDate: z.iso.date().nullable(),
		planStatus: vaccinePlanStatusSchema,
		skipOrCancelReason: z.string().nullable(),
		plannedByName: z.string().trim().min(1),
	},
);
export type RecallVaccinePlanItemDto = z.infer<
	typeof recallVaccinePlanItemSchema
>;

export const appointmentBoardResponseSchema = z.object({
	referenceTodayIso: z.iso.date(),
	appointments: z.array(appointmentItemSchema),
	scheduleExceptions: z.array(veterinarianScheduleExceptionSchema),
	reminders: z.array(appointmentReminderItemSchema),
	followUps: z.array(recallFollowUpItemSchema),
	vaccinePlans: z.array(recallVaccinePlanItemSchema),
});
export type AppointmentBoardResponse = z.infer<
	typeof appointmentBoardResponseSchema
>;

export const appointmentMutationResponseSchema = z.object({
	appointment: appointmentItemSchema,
	board: appointmentBoardResponseSchema,
});
export type AppointmentMutationResponse = z.infer<
	typeof appointmentMutationResponseSchema
>;

export const scheduleExceptionMutationResponseSchema = z.object({
	scheduleException: veterinarianScheduleExceptionSchema,
	board: appointmentBoardResponseSchema,
});
export type ScheduleExceptionMutationResponse = z.infer<
	typeof scheduleExceptionMutationResponseSchema
>;

export const followUpMutationResponseSchema = z.object({
	followUp: recallFollowUpItemSchema,
	board: appointmentBoardResponseSchema,
});
export type FollowUpMutationResponse = z.infer<
	typeof followUpMutationResponseSchema
>;

export const vaccinePlanMutationResponseSchema = z.object({
	vaccinePlan: recallVaccinePlanItemSchema,
	board: appointmentBoardResponseSchema,
});
export type VaccinePlanMutationResponse = z.infer<
	typeof vaccinePlanMutationResponseSchema
>;
