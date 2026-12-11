import { z } from "zod";
import {
	appointmentNumberSchema,
	appointmentTypeSchema,
} from "./appointment-primitives.schema";
import { coreSpeciesGroupSchema } from "./core.schema";
import { encounterStatusSchema } from "./encounters.schema";
import { ownerRegistrationCompletenessSchema } from "./owners.schema";
import {
	petClinicalSafetySchema,
	petDemographicsSchema,
	petStatusSchema,
} from "./pets.schema";

export const queueNumberSchema = z
	.string()
	.trim()
	.max(20)
	.regex(/^Q-[0-9]{3,}$/);
export type QueueNumberDto = z.infer<typeof queueNumberSchema>;

export const queueEntryTypeSchema = z.enum(["APPOINTMENT", "WALK_IN"]);
export type QueueEntryTypeDto = z.infer<typeof queueEntryTypeSchema>;

export const queuePriorityLevelSchema = z.enum([
	"NORMAL",
	"URGENT",
	"EMERGENCY",
]);
export type QueuePriorityLevelDto = z.infer<typeof queuePriorityLevelSchema>;

export const queueStatusSchema = z.enum([
	"WAITING",
	"IN_SERVICE",
	"ON_HOLD",
	"COMPLETED",
	"CANCELLED",
]);
export type QueueStatusDto = z.infer<typeof queueStatusSchema>;

export const queueLinkedEncounterSchema = z.object({
	encounterNumber: z.string().trim().min(1).max(30),
	encounterStatus: encounterStatusSchema,
	startedAt: z.iso.datetime({ offset: true }),
	closedAt: z.iso.datetime({ offset: true }).nullable(),
});
export type QueueLinkedEncounterDto = z.infer<
	typeof queueLinkedEncounterSchema
>;

export const queueEntryItemSchema = z.object({
	queueEntryId: z.int().positive(),
	queueDate: z.iso.date(),
	queueNumber: queueNumberSchema,
	sequenceNumber: z.int().positive(),
	entryType: queueEntryTypeSchema,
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
export type QueueEntryItemDto = z.infer<typeof queueEntryItemSchema>;

export const queueTransitionStatusInputSchema = z.object({
	queueEntryId: z.int().positive(),
	targetStatus: queueStatusSchema,
	veterinarianId: z.int().positive().nullable().optional(),
	cancellationReason: z.string().trim().max(500).nullable().optional(),
});
export type QueueTransitionStatusInput = z.infer<
	typeof queueTransitionStatusInputSchema
>;
