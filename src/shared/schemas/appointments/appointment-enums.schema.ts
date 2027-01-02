import { z } from "zod";
import { petVaccinePlanStatusSchema } from "#/shared/schemas/pets/pet-enums.schema";

export const APPOINTMENT_NUMBER_MAX_LENGTH = 30;
export const APPOINTMENT_NUMBER_PATTERN = /^APT-[0-9]{6}-[A-Z]{2}[0-9]{4,}$/;

export const appointmentNumberSchema = z
	.string()
	.trim()
	.max(APPOINTMENT_NUMBER_MAX_LENGTH)
	.regex(APPOINTMENT_NUMBER_PATTERN);
export type AppointmentNumberDto = z.infer<typeof appointmentNumberSchema>;

export const appointmentTypeSchema = z.enum([
	"CONSULTATION",
	"HEALTH_CHECK",
	"VACCINATION",
	"FOLLOW_UP",
	"MEDICAL_TREATMENT",
	"SURGERY",
	"DENTAL",
	"LABORATORY",
	"DIAGNOSTIC",
	"PREVENTIVE_CARE",
	"WOUND_CARE",
	"OTHER",
]);
export type AppointmentTypeDto = z.infer<typeof appointmentTypeSchema>;

export const appointmentRangeSchema = z.enum(["day", "week", "month"]);
export type AppointmentsRange = z.infer<typeof appointmentRangeSchema>;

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
	"IN_SERVICE",
	"COMPLETED",
	"CANCELLED",
	"NO_SHOW",
	"RESCHEDULED",
]);
export type AppointmentBookingStatusDto = z.infer<
	typeof appointmentBookingStatusSchema
>;

export const appointmentSourceSchema = z.enum(["SCHEDULED", "WALK_IN"]);
export type AppointmentSourceDto = z.infer<typeof appointmentSourceSchema>;

export const appointmentPriorityLevelSchema = z.enum([
	"NORMAL",
	"URGENT",
	"EMERGENCY",
]);
export type AppointmentPriorityLevelDto = z.infer<
	typeof appointmentPriorityLevelSchema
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

export const appointmentReminderChannelSchema = z.enum(["PHONE", "LINE_OA"]);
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

export const vaccinePlanStatusSchema = petVaccinePlanStatusSchema;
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
	"PROVIDER_UNAVAILABLE",
	"CLINIC_CLOSURE",
	"OTHER",
]);
export type AppointmentCancellationTypeDto = z.infer<
	typeof appointmentCancellationTypeSchema
>;

export const scheduleExceptionTypeSchema = z.enum([
	"SURGERY_BLOCK",
	"EMERGENCY_BUFFER",
	"BREAK",
	"NO_BOOKING_SLOT",
	"EXTRA_OPEN_SLOT",
]);
export type ScheduleExceptionTypeDto = z.infer<
	typeof scheduleExceptionTypeSchema
>;

export const scheduleExceptionStatusSchema = z.enum(["ACTIVE", "CANCELLED"]);
export type ScheduleExceptionStatusDto = z.infer<
	typeof scheduleExceptionStatusSchema
>;
