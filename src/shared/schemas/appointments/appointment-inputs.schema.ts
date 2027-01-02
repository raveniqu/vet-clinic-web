import { z } from "zod";
import { coreSpeciesGroupSchema } from "#/shared/schemas/core/core-enums.schema";
import { ownerRegistrationCompletenessSchema } from "#/shared/schemas/owners/owner-enums.schema";
import {
	PET_NAME_MAX_LENGTH,
	petStatusSchema,
	petTemperamentSchema,
} from "#/shared/schemas/pets/pet-enums.schema";
import {
	petClinicalSafetySchema,
	petDemographicsSchema,
} from "#/shared/schemas/pets/pet-responses.schema";
import {
	appointmentBookingChannelSchema,
	appointmentCancellationTypeSchema,
	appointmentConfirmationStatusSchema,
	appointmentPriorityLevelSchema,
	appointmentRangeSchema,
	appointmentReminderChannelSchema,
	appointmentReminderTypeSchema,
	appointmentTypeSchema,
	scheduleExceptionTypeSchema,
} from "./appointment-enums.schema";

export const appointmentsSearchSchema = z.object({
	range: appointmentRangeSchema.optional(),
	date: z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}$/)
		.optional()
		.catch(undefined),
	followUpId: z.coerce.number().int().positive().optional().catch(undefined),
	appointmentId: z.coerce.number().int().positive().optional().catch(undefined),
});
export type AppointmentsSearchParams = z.infer<typeof appointmentsSearchSchema>;

export const appointmentServiceInputSchema = z.object({
	serviceCatalogId: z.int().positive(),
	durationMinutes: z.int().positive(),
	notes: z.string().trim().max(500).nullable().optional(),
});
export type AppointmentServiceInput = z.infer<
	typeof appointmentServiceInputSchema
>;

export const appointmentPatientSnapshotInputSchema = z.object({
	ownerCode: z.string().trim().min(1).max(30),
	ownerName: z.string().trim().min(1).max(255),
	ownerPhone: z.string().trim().min(1).max(30),
	ownerLineId: z.string().max(100).nullable().default(null),
	ownerEmail: z.string().max(255).nullable().default(null),
	ownerAppointmentConsent: z.boolean().default(true),
	petCode: z.string().trim().min(1).max(30),
	petName: z.string().trim().min(1).max(150),
	speciesName: z.string().trim().min(1).max(100),
	speciesGroup: coreSpeciesGroupSchema,
	breedName: z.string().trim().min(1).max(150),
	petAgeLabel: z.string().trim().min(1).max(50),
	petStatus: petStatusSchema,
	petTemperament: petTemperamentSchema,
});
export type AppointmentPatientSnapshotInput = z.infer<
	typeof appointmentPatientSnapshotInputSchema
>;

export const createAppointmentInputSchema = z
	.object({
		ownerId: z.int().positive("กรุณาเลือกเจ้าของสัตว์เลี้ยง"),
		petId: z.int().positive("กรุณาเลือกสัตว์เลี้ยง"),
		patientSnapshot: appointmentPatientSnapshotInputSchema.optional(),
		appointmentType: appointmentTypeSchema,
		appointmentDate: z.iso.date("กรุณาระบุวันที่นัดหมาย"),
		scheduledStartAt: z.iso.datetime({ offset: true }),
		scheduledEndAt: z.iso.datetime({ offset: true }),
		appointmentReason: z
			.string()
			.trim()
			.min(1, "กรุณาระบุเหตุผลหรืออาการเบื้องต้น")
			.max(1000, "เหตุผลต้องไม่เกิน 1,000 ตัวอักษร"),
		bookingChannel: appointmentBookingChannelSchema,
		internalNotes: z.string().trim().max(1000).nullable().default(null),
		services: z
			.array(appointmentServiceInputSchema)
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
	appointmentReason: z
		.string()
		.trim()
		.min(1, "กรุณาระบุเหตุผลหรืออาการเบื้องต้น")
		.max(1000),
	bookingChannel: appointmentBookingChannelSchema,
	internalNotes: z.string().trim().max(1000).nullable(),
	services: z
		.array(appointmentServiceInputSchema)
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
		rescheduleNotes: z.string().trim().max(500).nullable().default(null),
		resetConfirmationToPending: z.boolean().default(true),
		sendReminderUpdate: z.boolean().default(false),
		reminderChannel: appointmentReminderChannelSchema.default("PHONE"),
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
	cancellationType: appointmentCancellationTypeSchema,
	cancellationReason: z
		.string()
		.trim()
		.min(1, "กรุณาระบุเหตุผลการยกเลิกนัดหมาย")
		.max(500, "เหตุผลต้องไม่เกิน 500 ตัวอักษร"),
	sendCancellationNotice: z.boolean().default(false),
	noticeChannel: appointmentReminderChannelSchema.default("PHONE"),
});
export type CancelAppointmentInput = z.infer<
	typeof cancelAppointmentInputSchema
>;

export const markNoShowInputSchema = z.object({
	appointmentId: z.int().positive(),
	noShowNotes: z.string().trim().max(500).nullable().default(null),
});
export type MarkNoShowInput = z.infer<typeof markNoShowInputSchema>;

export const updateAppointmentConfirmationInputSchema = z.object({
	appointmentId: z.int().positive(),
	confirmationStatus: appointmentConfirmationStatusSchema,
});
export type UpdateAppointmentConfirmationInput = z.infer<
	typeof updateAppointmentConfirmationInputSchema
>;

export const createAppointmentReminderInputSchema = z.object({
	appointmentId: z.int().positive(),
	reminderType: appointmentReminderTypeSchema,
	channel: appointmentReminderChannelSchema,
	messageContent: z
		.string()
		.trim()
		.min(1, "กรุณาระบุข้อความหรือบันทึกผลการติดต่อ")
		.max(1000),
	scheduledAt: z.iso.datetime({ offset: true }).optional(),
});
export type CreateAppointmentReminderInput = z.infer<
	typeof createAppointmentReminderInputSchema
>;

export const createScheduleExceptionInputSchema = z
	.object({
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

export const skipVaccinePlanInputSchema = z.object({
	vaccinationPlanId: z.int().positive(),
	reason: z.string().trim().min(1, "กรุณาระบุเหตุผลในการข้ามรอบ").max(500),
});
export type SkipVaccinePlanInput = z.infer<typeof skipVaccinePlanInputSchema>;

export const recordFollowUpContactInputSchema = z.object({
	followUpId: z.int().positive(),
	note: z.string().trim().min(1, "กรุณาระบุบันทึกผลการติดต่อ").max(500),
	markAsCompleted: z.boolean().default(false),
});
export type RecordFollowUpContactInput = z.infer<
	typeof recordFollowUpContactInputSchema
>;

export const recordVaccinePlanContactInputSchema = z.object({
	vaccinationPlanId: z.int().positive(),
	note: z.string().trim().min(1, "กรุณาระบุบันทึกผลการติดต่อ").max(500),
});
export type RecordVaccinePlanContactInput = z.infer<
	typeof recordVaccinePlanContactInputSchema
>;

export const cancelFollowUpInputSchema = z.object({
	followUpId: z.int().positive(),
	reason: z.string().trim().min(1, "กรุณาระบุเหตุผลในการปิดรายการ").max(500),
});
export type CancelFollowUpInput = z.infer<typeof cancelFollowUpInputSchema>;

export const appointmentVisitReasonSchema = z
	.string()
	.trim()
	.min(1, "กรุณาระบุอาการเบื้องต้นหรือเหตุผลที่มาคลินิก")
	.max(1000, "รายละเอียดต้องไม่เกิน 1,000 ตัวอักษร");

export const appointmentIntakeNotesSchema = z
	.string()
	.trim()
	.max(500, "หมายเหตุต้องไม่เกิน 500 ตัวอักษร")
	.nullable();

export const appointmentPhoneNumberSchema = z
	.string()
	.trim()
	.regex(/^[0-9]{9,10}$/, "กรุณากรอกเบอร์โทรศัพท์ 9-10 หลักให้ถูกต้อง");

export const walkInPetSnapshotInputSchema = z.object({
	petId: z.int().positive(),
	petCode: z.string().trim().min(1).max(30),
	petName: z.string().trim().min(1).max(150),
	speciesName: z.string().trim().min(1).max(100),
	speciesGroup: coreSpeciesGroupSchema,
	breedName: z.string().trim().min(1).max(150),
	petStatus: petStatusSchema,
	petDemographics: petDemographicsSchema,
	clinicalSafety: petClinicalSafetySchema,
	ownerId: z.int().positive(),
	ownerCode: z.string().trim().min(1).max(30),
	ownerName: z.string().trim().min(1).max(255),
	ownerPhone: z.string().trim().min(1).max(30),
	ownerIsJuristic: z.boolean().default(false),
	registrationCompleteness: ownerRegistrationCompletenessSchema,
});
export type WalkInPetSnapshotInput = z.infer<
	typeof walkInPetSnapshotInputSchema
>;

export const createWalkInAppointmentInputSchema = z.object({
	petSource: z.enum(["REGISTRY", "EMERGENCY_MOCK"]),
	petSnapshot: walkInPetSnapshotInputSchema,
	appointmentType: appointmentTypeSchema.default("CONSULTATION"),
	priorityLevel: appointmentPriorityLevelSchema.default("NORMAL"),
	visitReason: appointmentVisitReasonSchema,
	notes: appointmentIntakeNotesSchema.default(null),
});
export type CreateWalkInAppointmentInput = z.infer<
	typeof createWalkInAppointmentInputSchema
>;

export const createEmergencyWalkInAppointmentInputSchema = z.object({
	ownerId: z.int().positive().optional(),
	petId: z.int().positive().optional(),
	ownerCode: z.string().trim().min(1).max(30).optional(),
	petCode: z.string().trim().min(1).max(30).optional(),
	ownerName: z
		.string()
		.trim()
		.min(1, "กรุณากรอกชื่อเจ้าของหรือผู้นำส่งสัตว์")
		.max(255, "ชื่อเจ้าของต้องไม่เกิน 255 ตัวอักษร"),
	phoneNumber: appointmentPhoneNumberSchema,
	petName: z
		.string()
		.trim()
		.min(1, "กรุณากรอกชื่อสัตว์เลี้ยง")
		.max(
			PET_NAME_MAX_LENGTH,
			`ชื่อสัตว์เลี้ยงต้องไม่เกิน ${PET_NAME_MAX_LENGTH} ตัวอักษร`,
		),
	speciesName: z.string().trim().min(1).max(100).optional(),
	speciesGroup: coreSpeciesGroupSchema,
	verbalPrivacyAccepted: z.literal(true, {
		error: "กรุณายืนยันการรับทราบการบันทึกข้อมูลทางวาจาสำหรับกรณีฉุกเฉิน",
	}),
	visitReason: appointmentVisitReasonSchema,
	notes: appointmentIntakeNotesSchema.default(null),
});
export type CreateEmergencyWalkInAppointmentInput = z.infer<
	typeof createEmergencyWalkInAppointmentInputSchema
>;

export const startAppointmentServiceInputSchema = z.object({
	appointmentId: z.int().positive(),
	priorityLevel: appointmentPriorityLevelSchema.optional(),
	notes: appointmentIntakeNotesSchema.optional(),
});
export type StartAppointmentServiceInput = z.infer<
	typeof startAppointmentServiceInputSchema
>;

export const completeAppointmentInputSchema = z.object({
	appointmentId: z.int().positive(),
	notes: appointmentIntakeNotesSchema.optional(),
});
export type CompleteAppointmentInput = z.infer<
	typeof completeAppointmentInputSchema
>;
