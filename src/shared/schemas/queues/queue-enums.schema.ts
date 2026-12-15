import { z } from "zod";

export const QUEUE_NUMBER_MAX_LENGTH = 20;
export const QUEUE_NUMBER_PATTERN = /^Q-[0-9]{3,}$/;

export const queueNumberSchema = z
	.string()
	.trim()
	.max(QUEUE_NUMBER_MAX_LENGTH)
	.regex(QUEUE_NUMBER_PATTERN);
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
