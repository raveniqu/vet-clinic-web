import { z } from "zod";
import { coreSpeciesGroupSchema } from "./core.schema";
import {
	acquisitionChannelSchema,
	ownerGenderSchema,
	ownerPrefixSchema,
	ownerTypeSchema,
} from "./owners.schema";

export const appointmentRangeSchema = z.enum(["day", "week", "month"]);
export type AppointmentsRange = z.infer<typeof appointmentRangeSchema>;

export const appointmentsModeSchema = z.enum(["appointment", "queue"]);
export type AppointmentsMode = z.infer<typeof appointmentsModeSchema>;

export const appointmentsSearchSchema = z.object({
	mode: appointmentsModeSchema.optional(),
	range: appointmentRangeSchema.optional(),
	date: z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}$/)
		.optional()
		.catch(undefined),
});

// Below is old appointment

export const APPOINTMENT_NUMBER_MAX_LENGTH = 30;
export const APPOINTMENT_NUMBER_PATTERN = /^APT-[0-9]{6}-[A-Z]{2}[0-9]{4,}$/;

export const appointmentNumberSchema = z
	.string()
	.trim()
	.max(APPOINTMENT_NUMBER_MAX_LENGTH)
	.regex(APPOINTMENT_NUMBER_PATTERN);
export type AppointmentNumberDto = z.infer<typeof appointmentNumberSchema>;

export const queueNumberSchema = z
	.string()
	.trim()
	.max(20)
	.regex(/^Q-[0-9]{3,}$/);
export type QueueNumberDto = z.infer<typeof queueNumberSchema>;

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
	"SKIPPED",
	"CANCELLED",
]);
export type QueueStatusDto = z.infer<typeof queueStatusSchema>;

export const ownerRegistrationCompletenessSchema = z.enum([
	"COMPLETE",
	"EMERGENCY_MINIMAL",
]);
export type OwnerRegistrationCompletenessDto = z.infer<
	typeof ownerRegistrationCompletenessSchema
>;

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

export const petSexSchema = z.enum(["MALE", "FEMALE", "UNKNOWN"]);
export type PetSexDto = z.infer<typeof petSexSchema>;

export const petReproductiveStatusSchema = z.enum([
	"NEUTERED",
	"INTACT",
	"UNKNOWN",
]);
export type PetReproductiveStatusDto = z.infer<
	typeof petReproductiveStatusSchema
>;

export const allergyAssessmentStatusSchema = z.enum([
	"HAS_ALLERGIES",
	"NO_KNOWN_ALLERGIES",
	"UNASSESSED",
]);
export type AllergyAssessmentStatusDto = z.infer<
	typeof allergyAssessmentStatusSchema
>;

export const conditionAssessmentStatusSchema = z.enum([
	"HAS_CONDITIONS",
	"NO_KNOWN_CONDITIONS",
	"UNASSESSED",
]);
export type ConditionAssessmentStatusDto = z.infer<
	typeof conditionAssessmentStatusSchema
>;

export const encounterStatusSchema = z.enum([
	"IN_PROGRESS",
	"WAITING_RESULTS",
	"READY_FOR_DISCHARGE",
	"CLOSED",
	"CANCELLED",
]);
export type EncounterStatusDto = z.infer<typeof encounterStatusSchema>;

export const appointmentClinicalSafetySchema = z.object({
	allergyAssessmentStatus: allergyAssessmentStatusSchema,
	allergies: z.array(z.string().trim().min(1)),
	conditionAssessmentStatus: conditionAssessmentStatusSchema,
	chronicConditions: z.array(z.string().trim().min(1)),
	criticalAlerts: z.array(z.string().trim().min(1)),
});
export type AppointmentClinicalSafetyDto = z.infer<
	typeof appointmentClinicalSafetySchema
>;

export const appointmentPetDemographicsSchema = z.object({
	sex: petSexSchema,
	reproductiveStatus: petReproductiveStatusSchema,
	ageLabel: z.string().trim().min(1).max(50),
	dateOfBirth: z.iso.date().nullable().default(null),
	birthDateIsEstimated: z.boolean().default(false),
	color: z.string().trim().max(100).nullable().default(null),
	initialWeightKg: z.number().positive().nullable().default(null),
	temperament: appointmentPetTemperamentSchema,
	microchipNumber: z.string().trim().max(30).nullable().default(null),
});
export type AppointmentPetDemographicsDto = z.infer<
	typeof appointmentPetDemographicsSchema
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
	status: appointmentPetStatusSchema,
	demographics: appointmentPetDemographicsSchema,
	clinicalSafety: appointmentClinicalSafetySchema,
	registrationCompleteness: ownerRegistrationCompletenessSchema,
});
export type AppointmentDirectoryPetDto = z.infer<
	typeof appointmentDirectoryPetSchema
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
	linkedQueueNumber: queueNumberSchema.nullable(),
	linkedFollowUpId: z.int().positive().nullable(),
	linkedVaccinePlanId: z.int().positive().nullable(),
	createdAt: z.iso.datetime({ offset: true }),
	updatedAt: z.iso.datetime({ offset: true }),
	createdByName: z.string().trim().min(1),
	updatedByName: z.string().nullable(),
});
export type AppointmentItemDto = z.infer<typeof appointmentItemSchema>;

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
	petStatus: appointmentPetStatusSchema,
	petDemographics: appointmentPetDemographicsSchema,
	clinicalSafety: appointmentClinicalSafetySchema,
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

export const reassignAppointmentVetInputSchema = z.object({
	appointmentId: z.int().positive(),
	newVeterinarianId: z.int().positive("กรุณาเลือกสัตวแพทย์ผู้รับช่วงต่อ"),
	reason: z.string().trim().max(500).nullable().default(null),
	sendNoticeIfConsented: z.boolean().default(true),
	noticeChannel: reminderChannelSchema.default("LINE_OA"),
});
export type ReassignAppointmentVetInput = z.infer<
	typeof reassignAppointmentVetInputSchema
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

export const cancelScheduleExceptionInputSchema = z.object({
	scheduleExceptionId: z.int().positive(),
});
export type CancelScheduleExceptionInput = z.infer<
	typeof cancelScheduleExceptionInputSchema
>;

export const checkInAppointmentInputSchema = z.object({
	appointmentId: z.int().positive(),
	priorityLevel: queuePriorityLevelSchema.default("NORMAL"),
	veterinarianId: z.int().positive().nullable().optional(),
	notes: z.string().trim().max(500).nullable().default(null),
	openEncounterImmediately: z.boolean().default(false),
});
export type CheckInAppointmentInput = z.infer<
	typeof checkInAppointmentInputSchema
>;

export const inlineNewOwnerInputSchema = z.object({
	ownerType: ownerTypeSchema,
	prefix: ownerPrefixSchema,
	firstName: z.string().trim().min(1, "กรุณากรอกชื่อเจ้าของสัตว์").max(255),
	lastName: z.string().trim().max(255).nullable().default(null),
	phoneNumber: z
		.string()
		.trim()
		.regex(/^[0-9]{9,15}$/, "กรุณากรอกเบอร์โทรศัพท์เป็นตัวเลข 9–15 หลัก"),
	taxId: z
		.string()
		.trim()
		.regex(/^[0-9]{13}$/, "กรุณากรอกเลขประจำตัว 13 หลัก")
		.nullable()
		.default(null),
	dateOfBirth: z.iso.date().nullable().default(null),
	gender: ownerGenderSchema.nullable().default(null),
	lineId: z.string().trim().max(100).nullable().default(null),
	email: z.string().trim().max(255).nullable().default(null),
	acquisitionChannel: acquisitionChannelSchema.default("WALK_IN"),
	hasResidentialAddress: z.boolean().default(true),
	hasBillingAddress: z.boolean().default(false),
	privacyPolicyConsent: z.literal(true, {
		error: "ต้องยืนยันการรับทราบนโยบายความเป็นส่วนตัว (PDPA) ก่อนลงทะเบียน",
	}),
	appointmentConsent: z.boolean().default(true),
});
export type InlineNewOwnerInput = z.infer<typeof inlineNewOwnerInputSchema>;

export const inlineNewPetInputSchema = z.object({
	petName: z.string().trim().min(1, "กรุณากรอกชื่อสัตว์เลี้ยง").max(150),
	speciesGroup: coreSpeciesGroupSchema,
	speciesName: z.string().trim().min(1).max(100),
	breedName: z.string().trim().min(1).max(150).default("ไม่ระบุสายพันธุ์"),
	sex: petSexSchema.default("UNKNOWN"),
	reproductiveStatus: petReproductiveStatusSchema.default("UNKNOWN"),
	ageLabel: z.string().trim().min(1).max(50).default("ไม่ระบุอายุ"),
	initialWeightKg: z.number().positive().max(999.999).nullable().default(null),
	temperament: appointmentPetTemperamentSchema.default("DOCILE"),
	microchipNumber: z.string().trim().max(30).nullable().default(null),
	initialAllergyNotes: z.string().trim().max(500).nullable().default(null),
	initialMedicalNotes: z.string().trim().max(500).nullable().default(null),
});
export type InlineNewPetInput = z.infer<typeof inlineNewPetInputSchema>;

export const createWalkInQueueInputSchema = z.discriminatedUnion("mode", [
	z.object({
		mode: z.literal("EXISTING_PET"),
		petId: z.int().positive("กรุณาเลือกสัตว์เลี้ยง"),
		priorityLevel: queuePriorityLevelSchema.default("NORMAL"),
		visitReason: z
			.string()
			.trim()
			.min(1, "กรุณาระบุอาการเบื้องต้นหรือบริการที่มารับ")
			.max(1000),
		veterinarianId: z.int().positive().nullable().default(null),
		notes: z.string().trim().max(500).nullable().default(null),
		openEncounterImmediately: z.boolean().default(false),
	}),
	z.object({
		mode: z.literal("NEW_PET_EXISTING_OWNER"),
		ownerId: z.int().positive("กรุณาเลือกเจ้าของสัตว์เลี้ยง"),
		pet: inlineNewPetInputSchema,
		priorityLevel: queuePriorityLevelSchema.default("NORMAL"),
		visitReason: z
			.string()
			.trim()
			.min(1, "กรุณาระบุอาการเบื้องต้นหรือบริการที่มารับ")
			.max(1000),
		veterinarianId: z.int().positive().nullable().default(null),
		notes: z.string().trim().max(500).nullable().default(null),
		openEncounterImmediately: z.boolean().default(false),
	}),
	z.object({
		mode: z.literal("NEW_OWNER_AND_PET"),
		owner: inlineNewOwnerInputSchema,
		pet: inlineNewPetInputSchema,
		priorityLevel: queuePriorityLevelSchema.default("NORMAL"),
		visitReason: z
			.string()
			.trim()
			.min(1, "กรุณาระบุอาการเบื้องต้นหรือบริการที่มารับ")
			.max(1000),
		veterinarianId: z.int().positive().nullable().default(null),
		notes: z.string().trim().max(500).nullable().default(null),
		openEncounterImmediately: z.boolean().default(false),
	}),
]);
export type CreateWalkInQueueInput = z.infer<
	typeof createWalkInQueueInputSchema
>;

export const createEmergencyQuickIntakeInputSchema = z.object({
	existingPetId: z.int().positive().nullable().default(null),
	ownerName: z.string().trim().min(1, "กรุณากรอกชื่อเจ้าของหรือผู้นำส่งสัตว์").max(200),
	phoneNumber: z
		.string()
		.trim()
		.regex(/^[0-9]{9,15}$/, "กรุณากรอกเบอร์โทรศัพท์เป็นตัวเลข 9–15 หลัก"),
	petName: z.string().trim().min(1, "กรุณากรอกชื่อสัตว์เลี้ยง").max(150),
	speciesGroup: coreSpeciesGroupSchema,
	visitReason: z.string().trim().min(1, "กรุณาระบุอาการฉุกเฉินเบื้องต้น").max(1000),
	verbalPrivacyAccepted: z.literal(true, {
		error: "กรุณายืนยันการรับทราบสิทธิ์ PDPA ทางวาจาสำหรับกรณีฉุกเฉิน",
	}),
	veterinarianId: z.int().positive().nullable().default(null),
	notes: z.string().trim().max(500).nullable().default(null),
	openEncounterImmediately: z.boolean().default(false),
});
export type CreateEmergencyQuickIntakeInput = z.infer<
	typeof createEmergencyQuickIntakeInputSchema
>;

export const transitionQueueStatusInputSchema = z.object({
	queueEntryId: z.int().positive(),
	targetStatus: queueStatusSchema,
	veterinarianId: z.int().positive().nullable().optional(),
	cancellationReason: z.string().trim().max(500).nullable().optional(),
});
export type TransitionQueueStatusInput = z.infer<
	typeof transitionQueueStatusInputSchema
>;

export const updateQueueEntryInputSchema = z.object({
	queueEntryId: z.int().positive(),
	priorityLevel: queuePriorityLevelSchema,
	veterinarianId: z.int().positive().nullable(),
	visitReason: z
		.string()
		.trim()
		.min(1, "กรุณาระบุอาการเบื้องต้นหรือเหตุผลที่มาคลินิก")
		.max(1000),
	notes: z.string().trim().max(500).nullable(),
});
export type UpdateQueueEntryInput = z.infer<typeof updateQueueEntryInputSchema>;

export const completeEmergencyProfileInputSchema = z.object({
	ownerId: z.int().positive(),
	petId: z.int().positive(),
	lastName: z.string().trim().max(255).nullable().default(null),
	taxId: z
		.string()
		.trim()
		.regex(/^[0-9]{13}$/, "กรุณากรอกเลขประจำตัวประชาชน 13 หลัก"),
	dateOfBirth: z.iso.date().nullable().default(null),
	gender: ownerGenderSchema.nullable().default(null),
	addressLine: z.string().trim().min(1, "กรุณากรอกที่อยู่").max(255),
	subdistrict: z.string().trim().min(1, "กรุณากรอกแขวง/ตำบล").max(100),
	district: z.string().trim().min(1, "กรุณากรอกเขต/อำเภอ").max(100),
	province: z.string().trim().min(1, "กรุณากรอกจังหวัด").max(100),
	postalCode: z
		.string()
		.trim()
		.regex(/^[0-9]{5}$/, "กรุณากรอกรหัสไปรษณีย์ 5 หลัก"),
	appointmentConsent: z.boolean().default(true),
});
export type CompleteEmergencyProfileInput = z.infer<
	typeof completeEmergencyProfileInputSchema
>;

export const skipVaccinePlanInputSchema = z.object({
	vaccinationPlanId: z.int().positive(),
	reason: z.string().trim().min(1, "กรุณาระบุเหตุผลในการข้ามรอบ").max(500),
});
export type SkipVaccinePlanInput = z.infer<typeof skipVaccinePlanInputSchema>;

export const recordFollowUpContactInputSchema = z.object({
	followUpId: z.int().positive(),
	note: z.string().trim().min(1, "กรุณาระบุบันทึกผลการติดต่อ").max(500),
});
export type RecordFollowUpContactInput = z.infer<
	typeof recordFollowUpContactInputSchema
>;

export const cancelFollowUpInputSchema = z.object({
	followUpId: z.int().positive(),
	reason: z.string().trim().min(1, "กรุณาระบุเหตุผลในการปิดรายการ").max(500),
});
export type CancelFollowUpInput = z.infer<typeof cancelFollowUpInputSchema>;

export const registerDirectoryOwnerInputSchema = inlineNewOwnerInputSchema
	.omit({ privacyPolicyConsent: true })
	.extend({
		privacyPolicyConsent: z.boolean().default(true),
		registrationCompleteness:
			ownerRegistrationCompletenessSchema.default("COMPLETE"),
	});
export type RegisterDirectoryOwnerInput = z.infer<
	typeof registerDirectoryOwnerInputSchema
>;

export const registerDirectoryPetInputSchema = inlineNewPetInputSchema.extend({
	ownerId: z.int().positive(),
	petId: z.int().positive().optional(),
	petCode: z.string().trim().min(1).max(30).optional(),
	dateOfBirth: z.iso.date().nullable().default(null),
	birthDateIsEstimated: z.boolean().default(false),
	color: z.string().trim().max(100).nullable().default(null),
	status: appointmentPetStatusSchema.default("ACTIVE"),
	registrationCompleteness:
		ownerRegistrationCompletenessSchema.default("COMPLETE"),
});
export type RegisterDirectoryPetInput = z.infer<
	typeof registerDirectoryPetInputSchema
>;

export const appointmentsWorkspaceSnapshotSchema = z.object({
	referenceTodayIso: z.iso.date(),
	vets: z.array(appointmentVetSummarySchema),
	workSchedules: z.array(vetWorkScheduleSchema),
	approvedLeaves: z.array(vetApprovedLeaveSchema),
	scheduleExceptions: z.array(veterinarianScheduleExceptionSchema),
	owners: z.array(appointmentDirectoryOwnerSchema),
	pets: z.array(appointmentDirectoryPetSchema),
	appointments: z.array(appointmentItemSchema),
	reminders: z.array(appointmentReminderItemSchema),
	queueEntries: z.array(queueEntryItemSchema),
	followUps: z.array(recallFollowUpItemSchema),
	vaccinePlans: z.array(recallVaccinePlanItemSchema),
});
export type AppointmentsWorkspaceSnapshotDto = z.infer<
	typeof appointmentsWorkspaceSnapshotSchema
>;
