import { z } from "zod";
import { appointmentServiceOverridesMapSchema } from "#/client/features/appointments/models/appointment/appointment.model";
import {
	appointmentBookingChannelSchema,
	appointmentCancellationTypeSchema,
	appointmentReminderChannelSchema,
	appointmentReminderTypeSchema,
	appointmentTypeSchema,
} from "#/shared/schemas/appointments/appointment-enums.schema";

export const appointmentDetailEditFormSchema = z.object({
	appointmentType: appointmentTypeSchema,
	veterinarianId: z.string().trim().min(1),
	bookingChannel: appointmentBookingChannelSchema,
	appointmentReason: z
		.string()
		.trim()
		.min(1, "กรุณาระบุเหตุผลการนัดหมายหรืออาการเบื้องต้น")
		.max(1000, "เหตุผลต้องไม่เกิน 1,000 ตัวอักษร"),
	internalNotes: z.string().max(1000, "หมายเหตุภายในต้องไม่เกิน 1,000 ตัวอักษร"),
	selectedServiceIds: z
		.array(z.number().int().positive())
		.min(1, "กรุณาเลือกบริการอย่างน้อย 1 รายการ"),
	serviceOverrides: appointmentServiceOverridesMapSchema,
});
export type AppointmentDetailEditFormValues = z.infer<
	typeof appointmentDetailEditFormSchema
>;

export const INITIAL_APPOINTMENT_DETAIL_EDIT_FORM_VALUES: AppointmentDetailEditFormValues =
	{
		appointmentType: "CONSULTATION",
		veterinarianId: "UNASSIGNED",
		bookingChannel: "COUNTER",
		appointmentReason: "",
		internalNotes: "",
		selectedServiceIds: [],
		serviceOverrides: {},
	};

export const appointmentDetailRescheduleFormSchema = z.object({
	newAppointmentDate: z.iso.date("กรุณาระบุวันที่นัดหมายใหม่"),
	newStartMinuteOfDay: z.string().trim().min(1, "กรุณาเลือกเวลาเริ่มใหม่"),
	durationMinutes: z.string().trim().min(1, "กรุณาเลือกระยะเวลา"),
	newVeterinarianId: z.string().trim().min(1),
	resetConfirmationToPending: z.boolean(),
	sendReminderUpdate: z.boolean(),
	reminderChannel: appointmentReminderChannelSchema,
	rescheduleNotes: z.string().max(500, "หมายเหตุต้องไม่เกิน 500 ตัวอักษร"),
});
export type AppointmentDetailRescheduleFormValues = z.infer<
	typeof appointmentDetailRescheduleFormSchema
>;

export const INITIAL_APPOINTMENT_DETAIL_RESCHEDULE_VALUES: AppointmentDetailRescheduleFormValues =
	{
		newAppointmentDate: "",
		newStartMinuteOfDay: "540",
		durationMinutes: "30",
		newVeterinarianId: "UNASSIGNED",
		resetConfirmationToPending: true,
		sendReminderUpdate: false,
		reminderChannel: "PHONE",
		rescheduleNotes: "",
	};

export const appointmentDetailReassignVetFormSchema = z.object({
	newVeterinarianId: z.string().trim().min(1, "กรุณาเลือกสัตวแพทย์ผู้รับช่วงต่อ"),
	reason: z.string().max(500, "สาเหตุต้องไม่เกิน 500 ตัวอักษร"),
	sendNoticeIfConsented: z.boolean(),
	noticeChannel: appointmentReminderChannelSchema,
});
export type AppointmentDetailReassignVetFormValues = z.infer<
	typeof appointmentDetailReassignVetFormSchema
>;

export const INITIAL_APPOINTMENT_DETAIL_REASSIGN_VET_VALUES: AppointmentDetailReassignVetFormValues =
	{
		newVeterinarianId: "",
		reason: "",
		sendNoticeIfConsented: true,
		noticeChannel: "LINE_OA",
	};

export const appointmentDetailReminderFormSchema = z.object({
	reminderType: appointmentReminderTypeSchema,
	channel: appointmentReminderChannelSchema,
	messageContent: z
		.string()
		.trim()
		.min(1, "กรุณาระบุข้อความหรือบันทึกผลการติดต่อ")
		.max(1000, "ข้อความต้องไม่เกิน 1,000 ตัวอักษร"),
});
export type AppointmentDetailReminderFormValues = z.infer<
	typeof appointmentDetailReminderFormSchema
>;

export const INITIAL_APPOINTMENT_DETAIL_REMINDER_VALUES: AppointmentDetailReminderFormValues =
	{
		reminderType: "BEFORE_APPOINTMENT",
		channel: "LINE_OA",
		messageContent: "",
	};

export const appointmentDetailNoShowFormSchema = z.object({
	noShowNotes: z.string().max(500, "หมายเหตุต้องไม่เกิน 500 ตัวอักษร"),
});
export type AppointmentDetailNoShowFormValues = z.infer<
	typeof appointmentDetailNoShowFormSchema
>;

export const INITIAL_APPOINTMENT_DETAIL_NO_SHOW_VALUES: AppointmentDetailNoShowFormValues =
	{
		noShowNotes: "",
	};

export const appointmentDetailCancelFormSchema = z.object({
	cancellationType: appointmentCancellationTypeSchema,
	cancellationReason: z
		.string()
		.trim()
		.min(1, "กรุณาระบุเหตุผลการยกเลิกนัดหมาย")
		.max(500, "เหตุผลต้องไม่เกิน 500 ตัวอักษร"),
	sendCancellationNotice: z.boolean(),
	noticeChannel: appointmentReminderChannelSchema,
});
export type AppointmentDetailCancelFormValues = z.infer<
	typeof appointmentDetailCancelFormSchema
>;

export const INITIAL_APPOINTMENT_DETAIL_CANCEL_VALUES: AppointmentDetailCancelFormValues =
	{
		cancellationType: "OWNER_REQUEST",
		cancellationReason: "",
		sendCancellationNotice: false,
		noticeChannel: "PHONE",
	};
