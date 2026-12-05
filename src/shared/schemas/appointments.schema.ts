import { z } from "zod";
import { coreSpeciesGroupSchema } from "./core.schema";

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
	"DIAGNOSTIC",
	"OTHER",
]);
export type AppointmentTypeDto = z.infer<typeof appointmentTypeSchema>;

export const bookingChannelSchema = z.enum([
	"COUNTER",
	"PHONE",
	"LINE_OA",
	"OTHER",
]);
export type BookingChannelDto = z.infer<typeof bookingChannelSchema>;

export const bookingStatusSchema = z.enum([
	"PENDING_CONFIRMATION",
	"CONFIRMED",
	"CHECKED_IN",
	"IN_SERVICE",
	"COMPLETED",
	"CANCELLED",
	"NO_SHOW",
	"RESCHEDULED",
]);
export type BookingStatusDto = z.infer<typeof bookingStatusSchema>;

export const confirmationStatusSchema = z.enum([
	"PENDING",
	"CONFIRMED",
	"DECLINED",
	"NO_RESPONSE",
]);
export type ConfirmationStatusDto = z.infer<typeof confirmationStatusSchema>;

export const cancellationTypeSchema = z.enum([
	"OWNER_REQUEST",
	"VET_UNAVAILABLE",
	"CLINIC_CLOSURE",
	"OTHER",
]);
export type CancellationTypeDto = z.infer<typeof cancellationTypeSchema>;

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

export const reminderTypeSchema = z.enum([
	"BEFORE_APPOINTMENT",
	"CONFIRMATION_FOLLOW_UP",
	"APPOINTMENT_UPDATE",
	"APPOINTMENT_CANCELLATION",
]);
export type ReminderTypeDto = z.infer<typeof reminderTypeSchema>;

export const reminderChannelSchema = z.enum([
	"PHONE",
	"LINE_OA",
	"SMS",
	"EMAIL",
]);
export type ReminderChannelDto = z.infer<typeof reminderChannelSchema>;

export const reminderDeliveryStatusSchema = z.enum([
	"PENDING",
	"SENT",
	"DELIVERED",
	"FAILED",
	"CANCELLED",
	"BLOCKED_NO_CONSENT",
]);
export type ReminderDeliveryStatusDto = z.infer<
	typeof reminderDeliveryStatusSchema
>;

export const followUpTypeSchema = z.enum([
	"RECHECK",
	"SUTURE_REMOVAL",
	"LAB_RECHECK",
	"VACCINE_NEXT",
	"PHONE_CHECK",
]);
export type FollowUpTypeDto = z.infer<typeof followUpTypeSchema>;

export const followUpStatusSchema = z.enum([
	"PENDING",
	"SCHEDULED",
	"COMPLETED",
	"CANCELLED",
]);
export type FollowUpStatusDto = z.infer<typeof followUpStatusSchema>;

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

export const queuePriorityLevelSchema = z.enum([
	"NORMAL",
	"URGENT",
	"EMERGENCY",
]);
export type QueuePriorityLevelDto = z.infer<typeof queuePriorityLevelSchema>;

export const appointmentPetStatusSchema = z.enum([
	"ACTIVE",
	"INACTIVE",
	"LOST",
	"TRANSFERRED",
	"DECEASED",
]);
export type AppointmentPetStatusDto = z.infer<
	typeof appointmentPetStatusSchema
>;

export const appointmentPetTemperamentSchema = z.enum([
	"DOCILE",
	"NERVOUS",
	"AGGRESSIVE",
	"NEEDS_MUZZLE",
]);
export type AppointmentPetTemperamentDto = z.infer<
	typeof appointmentPetTemperamentSchema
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

export const appointmentVetSummarySchema = z.object({
	employeeId: z.int().positive(),
	employeeCode: z.string().trim().min(1).max(30),
	fullName: z.string().trim().min(1).max(200),
	shortName: z.string().trim().min(1).max(100),
	role: z.enum(["VETERINARIAN", "CLINIC_OWNER"]),
	specialty: z.string().trim().max(150),
	status: z.enum(["ACTIVE", "INACTIVE", "RESIGNED"]),
});
export type AppointmentVetSummaryDto = z.infer<
	typeof appointmentVetSummarySchema
>;

export const vetWorkScheduleSchema = z.object({
	scheduleId: z.int().positive(),
	employeeId: z.int().positive(),
	scheduleType: z.enum(["RECURRING_WEEKLY", "SPECIFIC_DATE"]),
	dayOfWeek: z.int().min(1).max(7).nullable(),
	workDate: z.iso.date().nullable(),
	startTime: z.string().regex(/^\d{2}:\d{2}$/),
	endTime: z.string().regex(/^\d{2}:\d{2}$/),
	effectiveFrom: z.iso.date().nullable(),
	effectiveTo: z.iso.date().nullable(),
	status: z.enum(["ACTIVE", "INACTIVE"]),
	notes: z.string().nullable(),
});
export type VetWorkScheduleDto = z.infer<typeof vetWorkScheduleSchema>;

export const vetApprovedLeaveSchema = z.object({
	leaveId: z.int().positive(),
	employeeId: z.int().positive(),
	leaveType: z.enum(["SICK_LEAVE", "PERSONAL_LEAVE", "ANNUAL_LEAVE", "OTHER"]),
	startAt: z.iso.datetime({ offset: true }),
	endAt: z.iso.datetime({ offset: true }),
	reason: z.string().nullable(),
	leaveStatus: z.enum(["PENDING", "APPROVED", "REJECTED", "CANCELLED"]),
});
export type VetApprovedLeaveDto = z.infer<typeof vetApprovedLeaveSchema>;

export const veterinarianScheduleExceptionSchema = z.object({
	scheduleExceptionId: z.int().positive(),
	veterinarianId: z.int().positive(),
	exceptionType: scheduleExceptionTypeSchema,
	exceptionDate: z.iso.date(),
	startAt: z.iso.datetime({ offset: true }),
	endAt: z.iso.datetime({ offset: true }),
	reason: z.string().nullable(),
	status: scheduleExceptionStatusSchema,
	createdAt: z.iso.datetime({ offset: true }),
	updatedAt: z.iso.datetime({ offset: true }),
	createdByName: z.string().trim().min(1),
});
export type VeterinarianScheduleExceptionDto = z.infer<
	typeof veterinarianScheduleExceptionSchema
>;

export const appointmentReminderItemSchema = z.object({
	reminderId: z.int().positive(),
	appointmentId: z.int().positive(),
	ownerId: z.int().positive(),
	reminderType: reminderTypeSchema,
	channel: reminderChannelSchema,
	recipient: z.string().trim().min(1).max(255),
	messageContent: z.string().trim().min(1),
	scheduledAt: z.iso.datetime({ offset: true }),
	sentAt: z.iso.datetime({ offset: true }).nullable(),
	deliveryStatus: reminderDeliveryStatusSchema,
	sentByName: z.string().nullable(),
	lastError: z.string().nullable(),
	createdAt: z.iso.datetime({ offset: true }),
});
export type AppointmentReminderItemDto = z.infer<
	typeof appointmentReminderItemSchema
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
	petStatus: appointmentPetStatusSchema,
	petTemperament: appointmentPetTemperamentSchema,
	appointmentType: appointmentTypeSchema,
	appointmentDate: z.iso.date(),
	scheduledStartAt: z.iso.datetime({ offset: true }),
	scheduledEndAt: z.iso.datetime({ offset: true }),
	veterinarianId: z.int().positive().nullable(),
	appointmentReason: z.string().trim().max(1000),
	bookingChannel: bookingChannelSchema,
	bookingStatus: bookingStatusSchema,
	confirmationStatus: confirmationStatusSchema,
	confirmedAt: z.iso.datetime({ offset: true }).nullable(),
	cancellationType: cancellationTypeSchema.nullable(),
	cancellationReason: z.string().nullable(),
	cancelledAt: z.iso.datetime({ offset: true }).nullable(),
	cancelledByName: z.string().nullable(),
	noShowMarkedAt: z.iso.datetime({ offset: true }).nullable(),
	noShowNotes: z.string().nullable(),
	internalNotes: z.string().nullable(),
	services: z.array(appointmentServiceSnapshotSchema),
	linkedQueueEntryId: z.int().positive().nullable(),
	linkedQueueNumber: z.string().nullable(),
	linkedFollowUpId: z.int().positive().nullable(),
	linkedVaccinePlanId: z.int().positive().nullable(),
	createdAt: z.iso.datetime({ offset: true }),
	updatedAt: z.iso.datetime({ offset: true }),
	createdByName: z.string().trim().min(1),
	updatedByName: z.string().nullable(),
});
export type AppointmentItemDto = z.infer<typeof appointmentItemSchema>;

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
	petStatus: appointmentPetStatusSchema,
	ownerId: z.int().positive(),
	ownerName: z.string().trim().min(1).max(255),
	ownerPhone: z.string().trim().min(1).max(30),
	ownerAppointmentConsent: z.boolean(),
	veterinarianId: z.int().positive().nullable(),
	followUpType: followUpTypeSchema,
	recommendedDate: z.iso.date(),
	reason: z.string().trim().min(1),
	linkedAppointmentId: z.int().positive().nullable(),
	linkedAppointmentNumber: appointmentNumberSchema.nullable(),
	status: followUpStatusSchema,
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
	petStatus: appointmentPetStatusSchema,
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

export const createAppointmentInputSchema = z
	.object({
		ownerId: z.int().positive("กรุณาเลือกเจ้าของสัตว์เลี้ยง"),
		petId: z.int().positive("กรุณาเลือกสัตว์เลี้ยง"),
		appointmentType: appointmentTypeSchema,
		appointmentDate: z.iso.date("กรุณาระบุวันที่นัดหมาย"),
		scheduledStartAt: z.iso.datetime({ offset: true }),
		scheduledEndAt: z.iso.datetime({ offset: true }),
		veterinarianId: z.int().positive().nullable(),
		appointmentReason: z
			.string()
			.trim()
			.min(1, "กรุณาระบุเหตุผลหรืออาการเบื้องต้น")
			.max(1000, "เหตุผลต้องไม่เกิน 1,000 ตัวอักษร"),
		bookingChannel: bookingChannelSchema,
		internalNotes: z.string().trim().max(1000).nullable().default(null),
		services: z
			.array(appointmentServiceSnapshotSchema)
			.min(1, "กรุณาเลือกบริการอย่างน้อย 1 รายการ"),
		confirmImmediately: z.boolean().default(false),
		linkedFollowUpId: z.int().positive().nullable().default(null),
		linkedVaccinePlanId: z.int().positive().nullable().default(null),
	})
	.refine(
		(val) => Date.parse(val.scheduledEndAt) > Date.parse(val.scheduledStartAt),
		{
			message: "เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น",
			path: ["scheduledEndAt"],
		},
	);
export type CreateAppointmentInput = z.infer<
	typeof createAppointmentInputSchema
>;

export const updateAppointmentInputSchema = z.object({
	appointmentId: z.int().positive(),
	appointmentType: appointmentTypeSchema,
	veterinarianId: z.int().positive().nullable(),
	appointmentReason: z
		.string()
		.trim()
		.min(1, "กรุณาระบุเหตุผลหรืออาการเบื้องต้น")
		.max(1000),
	bookingChannel: bookingChannelSchema,
	internalNotes: z.string().trim().max(1000).nullable(),
	services: z
		.array(appointmentServiceSnapshotSchema)
		.min(1, "กรุณาเลือกบริการอย่างน้อย 1 รายการ"),
});
export type UpdateAppointmentInput = z.infer<
	typeof updateAppointmentInputSchema
>;

export const rescheduleAppointmentInputSchema = z
	.object({
		appointmentId: z.int().positive(),
		newAppointmentDate: z.iso.date(),
		newScheduledStartAt: z.iso.datetime({ offset: true }),
		newScheduledEndAt: z.iso.datetime({ offset: true }),
		newVeterinarianId: z.int().positive().nullable(),
		rescheduleNotes: z.string().trim().max(500).nullable().default(null),
		resetConfirmationToPending: z.boolean().default(true),
		sendReminderUpdate: z.boolean().default(false),
		reminderChannel: reminderChannelSchema.default("PHONE"),
	})
	.refine(
		(val) =>
			Date.parse(val.newScheduledEndAt) > Date.parse(val.newScheduledStartAt),
		{
			message: "เวลาสิ้นสุดใหม่ต้องมากกว่าเวลาเริ่มต้นใหม่",
			path: ["newScheduledEndAt"],
		},
	);
export type RescheduleAppointmentInput = z.infer<
	typeof rescheduleAppointmentInputSchema
>;

export const cancelAppointmentInputSchema = z.object({
	appointmentId: z.int().positive(),
	cancellationType: cancellationTypeSchema,
	cancellationReason: z
		.string()
		.trim()
		.min(1, "กรุณาระบุเหตุผลการยกเลิกนัดหมาย")
		.max(500, "เหตุผลต้องไม่เกิน 500 ตัวอักษร"),
	sendCancellationNotice: z.boolean().default(false),
	noticeChannel: reminderChannelSchema.default("PHONE"),
});
export type CancelAppointmentInput = z.infer<
	typeof cancelAppointmentInputSchema
>;

export const markNoShowInputSchema = z.object({
	appointmentId: z.int().positive(),
	noShowNotes: z.string().trim().max(500).nullable().default(null),
});
export type MarkNoShowInput = z.infer<typeof markNoShowInputSchema>;

export const updateConfirmationInputSchema = z.object({
	appointmentId: z.int().positive(),
	confirmationStatus: confirmationStatusSchema,
});
export type UpdateConfirmationInput = z.infer<
	typeof updateConfirmationInputSchema
>;

export const createAppointmentReminderInputSchema = z.object({
	appointmentId: z.int().positive(),
	reminderType: reminderTypeSchema,
	channel: reminderChannelSchema,
	messageContent: z
		.string()
		.trim()
		.min(1, "กรุณาระบุข้อความหรือบันทึกผลการติดต่อ")
		.max(1000),
});
export type CreateAppointmentReminderInput = z.infer<
	typeof createAppointmentReminderInputSchema
>;

export const createScheduleExceptionInputSchema = z
	.object({
		veterinarianId: z.int().positive("กรุณาเลือกสัตวแพทย์"),
		exceptionType: scheduleExceptionTypeSchema,
		exceptionDate: z.iso.date("กรุณาระบุวันที่"),
		startAt: z.iso.datetime({ offset: true }),
		endAt: z.iso.datetime({ offset: true }),
		reason: z.string().trim().max(500).nullable().default(null),
	})
	.refine((val) => Date.parse(val.endAt) > Date.parse(val.startAt), {
		message: "เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น",
		path: ["endAt"],
	});
export type CreateScheduleExceptionInput = z.infer<
	typeof createScheduleExceptionInputSchema
>;

export const checkInAppointmentInputSchema = z.object({
	appointmentId: z.int().positive(),
	priorityLevel: queuePriorityLevelSchema.default("NORMAL"),
	notes: z.string().trim().max(500).nullable().default(null),
});
export type CheckInAppointmentInput = z.infer<
	typeof checkInAppointmentInputSchema
>;
