import { z } from "zod";
import { coreSpeciesGroupSchema } from "#/shared/schemas/core/core-enums.schema";
import { scheduleExceptionTypeSchema } from "#/shared/schemas/employees/employee-enums.schema";
import {
	petStatusSchema,
	petTemperamentSchema,
} from "#/shared/schemas/pets/pet-enums.schema";
import {
	appointmentBookingChannelSchema,
	appointmentCancellationTypeSchema,
	appointmentConfirmationStatusSchema,
	appointmentRangeSchema,
	appointmentReminderChannelSchema,
	appointmentReminderTypeSchema,
	appointmentsModeSchema,
	appointmentTypeSchema,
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

export const appointmentServiceInputSchema = z.object({
	serviceCatalogId: z.int().positive(),
	serviceCodeSnapshot: z.string().trim().min(1).max(50),
	serviceNameSnapshot: z.string().trim().min(1).max(200),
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
		veterinarianId: z.int().positive().nullable(),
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
	veterinarianId: z.int().positive().nullable(),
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
		newVeterinarianId: z.int().positive().nullable(),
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

export const reassignAppointmentVetInputSchema = z.object({
	appointmentId: z.int().positive(),
	newVeterinarianId: z.int().positive("กรุณาเลือกสัตวแพทย์ผู้รับช่วงต่อ"),
	reason: z.string().trim().max(500).nullable().default(null),
	sendNoticeIfConsented: z.boolean().default(true),
	noticeChannel: appointmentReminderChannelSchema.default("LINE_OA"),
});
export type ReassignAppointmentVetInput = z.infer<
	typeof reassignAppointmentVetInputSchema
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
