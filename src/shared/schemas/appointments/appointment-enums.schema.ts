import { z } from "zod";
import { standardServiceCategoryCodeSchema } from "#/shared/schemas/core/core-enums.schema";

export const APPOINTMENT_NUMBER_MAX_LENGTH = 30;
export const APPOINTMENT_NUMBER_PATTERN = /^APT-[0-9]{6}-[A-Z]{2}[0-9]{4,}$/;

export const appointmentNumberSchema = z
	.string()
	.trim()
	.max(APPOINTMENT_NUMBER_MAX_LENGTH)
	.regex(APPOINTMENT_NUMBER_PATTERN);
export type AppointmentNumberDto = z.infer<typeof appointmentNumberSchema>;

export const appointmentTypeSchema = z.enum([
	...standardServiceCategoryCodeSchema.options,
	"FOLLOW_UP",
]);
export type AppointmentTypeDto = z.infer<typeof appointmentTypeSchema>;

export const appointmentRangeSchema = z.enum(["day", "week", "month"]);
export type AppointmentsRange = z.infer<typeof appointmentRangeSchema>;

export const appointmentsModeSchema = z.enum(["appointment", "queue"]);
export type AppointmentsMode = z.infer<typeof appointmentsModeSchema>;

export const appointmentBookingChannelSchema = z.enum([
	"COUNTER",
	"PHONE",
	"LINE_OA",
	"OTHER",
]);
export type AppointmentBookingChannelDto = z.infer<
	typeof appointmentBookingChannelSchema
>;

export const appointmentBookingStatusSchema = z.enum([
	"PENDING_CONFIRMATION",
	"CONFIRMED",
	"CHECKED_IN",
	"IN_SERVICE",
	"COMPLETED",
	"CANCELLED",
	"NO_SHOW",
	"RESCHEDULED",
]);
export type AppointmentBookingStatusDto = z.infer<
	typeof appointmentBookingStatusSchema
>;

export const appointmentReminderTypeSchema = z.enum([
	"BEFORE_APPOINTMENT",
	"CONFIRMATION_FOLLOW_UP",
	"APPOINTMENT_UPDATE",
	"APPOINTMENT_CANCELLATION",
]);
export type AppointmentReminderTypeDto = z.infer<
	typeof appointmentReminderTypeSchema
>;

export const appointmentReminderChannelSchema = z.enum([
	"PHONE",
	"LINE_OA",
	"SMS",
	"EMAIL",
]);
export type AppointmentReminderChannelDto = z.infer<
	typeof appointmentReminderChannelSchema
>;

export const appointmentReminderDeliveryStatusSchema = z.enum([
	"PENDING",
	"SENT",
	"DELIVERED",
	"FAILED",
	"CANCELLED",
	"BLOCKED_NO_CONSENT",
]);
export type AppointmentReminderDeliveryStatusDto = z.infer<
	typeof appointmentReminderDeliveryStatusSchema
>;

export const appointmentFollowUpTypeSchema = z.enum([
	"RECHECK",
	"SUTURE_REMOVAL",
	"LAB_RECHECK",
	"VACCINE_NEXT",
	"PHONE_CHECK",
]);
export type AppointmentFollowUpTypeDto = z.infer<
	typeof appointmentFollowUpTypeSchema
>;

export const appointmentFollowUpStatusSchema = z.enum([
	"PENDING",
	"SCHEDULED",
	"COMPLETED",
	"CANCELLED",
]);
export type AppointmentFollowUpStatusDto = z.infer<
	typeof appointmentFollowUpStatusSchema
>;

export const vaccinePlanCategorySchema = z.enum([
	"VACCINE",
	"DEWORMING",
	"PARASITE_CONTROL",
]);
export type VaccinePlanCategoryDto = z.infer<typeof vaccinePlanCategorySchema>;

export const vaccinePlanStatusSchema = z.enum([
	"PLANNED",
	"DUE",
	"OVERDUE",
	"COMPLETED",
	"SKIPPED",
	"CANCELLED",
]);
export type VaccinePlanStatusDto = z.infer<typeof vaccinePlanStatusSchema>;

export const appointmentConfirmationStatusSchema = z.enum([
	"PENDING",
	"CONFIRMED",
	"DECLINED",
	"NO_RESPONSE",
]);
export type AppointmentConfirmationStatusDto = z.infer<
	typeof appointmentConfirmationStatusSchema
>;

export const appointmentCancellationTypeSchema = z.enum([
	"OWNER_REQUEST",
	"VET_UNAVAILABLE",
	"CLINIC_CLOSURE",
	"OTHER",
]);
export type AppointmentCancellationTypeDto = z.infer<
	typeof appointmentCancellationTypeSchema
>;

export const legacyQueueNumberSchema = z
	.string()
	.trim()
	.max(20)
	.regex(/^Q-[0-9]{3,}$/);
export const legacyQueueEntryTypeSchema = z.enum(["APPOINTMENT", "WALK_IN"]);
export const legacyQueuePriorityLevelSchema = z.enum([
	"NORMAL",
	"URGENT",
	"EMERGENCY",
]);
export const legacyQueueStatusSchema = z.enum([
	"WAITING",
	"IN_SERVICE",
	"ON_HOLD",
	"COMPLETED",
	"CANCELLED",
]);
export type LegacyAppointmentQueueStatusDto = z.infer<
	typeof legacyQueueStatusSchema
>;
