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

export const queueBookingChannelSchema = z.enum([
	"COUNTER",
	"PHONE",
	"LINE_OA",
	"OTHER",
]);
export type QueueBookingChannelDto = z.infer<typeof queueBookingChannelSchema>;

export const queueBookingStatusSchema = z.enum([
	"PENDING_CONFIRMATION",
	"CONFIRMED",
	"CHECKED_IN",
	"IN_SERVICE",
	"COMPLETED",
	"CANCELLED",
	"NO_SHOW",
	"RESCHEDULED",
]);
export type QueueBookingStatusDto = z.infer<typeof queueBookingStatusSchema>;

export const queueConfirmationStatusSchema = z.enum([
	"PENDING",
	"CONFIRMED",
	"DECLINED",
	"NO_RESPONSE",
]);
export type QueueConfirmationStatusDto = z.infer<
	typeof queueConfirmationStatusSchema
>;
