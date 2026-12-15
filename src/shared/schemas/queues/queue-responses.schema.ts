import { z } from "zod";
import {
	appointmentBookingChannelSchema,
	appointmentBookingStatusSchema,
	appointmentConfirmationStatusSchema,
	appointmentNumberSchema,
	appointmentTypeSchema,
} from "../appointments/appointment-enums.schema";
import { coreSpeciesGroupSchema } from "../core/core-enums.schema";
import {
	employeeCodeSchema,
	employeeStatusSchema,
} from "../employees/employee-enums.schema";
import { encounterStatusSchema } from "../encounters/encounter-enums.schema";
import { ownerRegistrationCompletenessSchema } from "../owners/owner-enums.schema";
import { petStatusSchema } from "../pets/pet-enums.schema";
import {
	petClinicalSafetySchema,
	petDemographicsSchema,
} from "../pets/pet-responses.schema";
import {
	queueEntryTypeSchema,
	queueNumberSchema,
	queuePriorityLevelSchema,
	queueStatusSchema,
} from "./queue-enums.schema";

export const queueVetSummarySchema = z.object({
	employeeId: z.int().positive(),
	employeeCode: employeeCodeSchema,
	fullName: z.string().trim().min(1).max(200),
	shortName: z.string().trim().min(1).max(100),
	specialty: z.string().trim().max(150),
	status: employeeStatusSchema,
});
export type QueueVetSummaryDto = z.infer<typeof queueVetSummarySchema>;

export const queueLinkedEncounterSchema = z.object({
	encounterNumber: z.string().trim().min(1).max(30),
	encounterStatus: encounterStatusSchema,
	startedAt: z.iso.datetime({ offset: true }),
	closedAt: z.iso.datetime({ offset: true }).nullable(),
});
export type QueueLinkedEncounterDto = z.infer<
	typeof queueLinkedEncounterSchema
>;

export const queueServiceSnapshotSchema = z.object({
	serviceCatalogId: z.int().positive(),
	serviceCodeSnapshot: z.string().trim().min(1).max(50),
	serviceNameSnapshot: z.string().trim().min(1).max(200),
	durationMinutes: z.int().positive(),
});
export type QueueServiceSnapshotDto = z.infer<
	typeof queueServiceSnapshotSchema
>;

export const queueAppointmentSummarySchema = z.object({
	appointmentId: z.int().positive(),
	appointmentNumber: appointmentNumberSchema,
	appointmentType: appointmentTypeSchema,
	scheduledStartAt: z.iso.datetime({ offset: true }),
	scheduledEndAt: z.iso.datetime({ offset: true }),
	bookingChannel: appointmentBookingChannelSchema,
	internalNotes: z.string().nullable(),
	services: z.array(queueServiceSnapshotSchema),
});
export type QueueAppointmentSummaryDto = z.infer<
	typeof queueAppointmentSummarySchema
>;

export const queueEntrySchema = z.object({
	queueEntryId: z.int().positive(),
	queueDate: z.iso.date(),
	queueNumber: queueNumberSchema,
	sequenceNumber: z.int().positive(),
	entryType: queueEntryTypeSchema,
	appointmentSummary: queueAppointmentSummarySchema.nullable(),
	ownerId: z.int().positive(),
	ownerCode: z.string().trim().min(1).max(30),
	ownerName: z.string().trim().min(1).max(255),
	ownerPhone: z.string().trim().min(1).max(30),
	ownerIsJuristic: z.boolean(),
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
	priorityLevel: queuePriorityLevelSchema,
	visitReason: z.string().trim().max(1000),
	queueStatus: queueStatusSchema,
	arrivedAt: z.iso.datetime({ offset: true }),
	serviceStartedAt: z.iso.datetime({ offset: true }).nullable(),
	completedAt: z.iso.datetime({ offset: true }).nullable(),
	notes: z.string().nullable(),
	cancellationReason: z.string().nullable(),
	linkedEncounter: queueLinkedEncounterSchema.nullable(),
	createdAt: z.iso.datetime({ offset: true }),
	updatedAt: z.iso.datetime({ offset: true }),
	createdByName: z.string().trim().min(1),
	updatedByName: z.string().nullable(),
});
export type QueueEntryDto = z.infer<typeof queueEntrySchema>;

export const queueTodayAppointmentSchema = z.object({
	appointmentId: z.int().positive(),
	appointmentNumber: appointmentNumberSchema,
	appointmentType: appointmentTypeSchema,
	scheduledStartAt: z.iso.datetime({ offset: true }),
	scheduledEndAt: z.iso.datetime({ offset: true }),
	ownerId: z.int().positive(),
	ownerCode: z.string().trim().min(1).max(30),
	ownerName: z.string().trim().min(1).max(255),
	ownerPhone: z.string().trim().min(1).max(30),
	petId: z.int().positive(),
	petCode: z.string().trim().min(1).max(30),
	petName: z.string().trim().min(1).max(150),
	speciesName: z.string().trim().min(1).max(100),
	speciesGroup: coreSpeciesGroupSchema,
	breedName: z.string().trim().min(1).max(150),
	petStatus: petStatusSchema,
	petDemographics: petDemographicsSchema,
	clinicalSafety: petClinicalSafetySchema,
	veterinarianId: z.int().positive().nullable(),
	appointmentReason: z.string().trim().max(1000),
	bookingChannel: appointmentBookingChannelSchema,
	bookingStatus: appointmentBookingStatusSchema,
	confirmationStatus: appointmentConfirmationStatusSchema,
	noShowNotes: z.string().nullable(),
	internalNotes: z.string().nullable(),
	services: z.array(queueServiceSnapshotSchema),
	linkedQueueEntryId: z.int().positive().nullable(),
	linkedQueueNumber: queueNumberSchema.nullable(),
});
export type QueueTodayAppointmentDto = z.infer<
	typeof queueTodayAppointmentSchema
>;

export const queueEmergencyClientRecordSchema = z.object({
	ownerId: z.int().positive(),
	ownerCode: z.string().trim().min(1).max(30),
	ownerName: z.string().trim().min(1).max(255),
	ownerPhone: z.string().trim().min(1).max(30),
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
});
export type QueueEmergencyClientRecordDto = z.infer<
	typeof queueEmergencyClientRecordSchema
>;

export const queueBoardResponseSchema = z.object({
	referenceTodayIso: z.iso.date(),
	vets: z.array(queueVetSummarySchema),
	queueEntries: z.array(queueEntrySchema),
	todayAppointments: z.array(queueTodayAppointmentSchema),
	emergencyClients: z.array(queueEmergencyClientRecordSchema),
});
export type QueueBoardResponse = z.infer<typeof queueBoardResponseSchema>;

export const queueMutationResponseSchema = z.object({
	queueEntry: queueEntrySchema,
	board: queueBoardResponseSchema,
});
export type QueueMutationResponse = z.infer<typeof queueMutationResponseSchema>;
