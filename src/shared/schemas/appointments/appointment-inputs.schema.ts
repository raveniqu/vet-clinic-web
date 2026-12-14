import { z } from "zod";
import {
	appointmentRangeSchema,
	appointmentsModeSchema,
	legacyQueueStatusSchema,
} from "./appointment-enums.schema";

export const appointmentsSearchSchema = z.object({
	mode: appointmentsModeSchema.optional(),
	range: appointmentRangeSchema.optional(),
	date: z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}$/)
		.optional()
		.catch(undefined),
});
export type AppointmentsSearchParams = z.infer<typeof appointmentsSearchSchema>;

export const legacyQueueTransitionStatusInputSchema = z.object({
	queueEntryId: z.int().positive(),
	targetStatus: legacyQueueStatusSchema,
	veterinarianId: z.int().positive().nullable().optional(),
	cancellationReason: z.string().trim().max(500).nullable().optional(),
});
export type LegacyQueueTransitionStatusInput = z.infer<
	typeof legacyQueueTransitionStatusInputSchema
>;
