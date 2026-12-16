import { z } from "zod";
import { appointmentServiceOverridesMapSchema } from "#/client/features/appointments/models/appointment/appointment.model";
import { buildBangkokIsoDateTime } from "#/client/shared/helpers/bangkok-time.helper";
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

export const reminderScheduleModeSchema = z.enum(["IMMEDIATE", "SCHEDULED"]);
export type ReminderScheduleMode = z.infer<typeof reminderScheduleModeSchema>;

export const appointmentDetailReminderFormSchema = z
	.object({
		reminderType: appointmentReminderTypeSchema,
		channel: appointmentReminderChannelSchema,
		scheduleMode: reminderScheduleModeSchema,
		scheduledDate: z.string(),
		scheduledMinuteOfDay: z.string(),
		messageContent: z
			.string()
			.trim()
			.min(1, "กรุณาระบุข้อความหรือบันทึกผลการติดต่อ")
			.max(1000, "ข้อความต้องไม่เกิน 1,000 ตัวอักษร"),
	})
	.superRefine((val, ctx) => {
		if (val.channel !== "LINE_OA" || val.scheduleMode !== "SCHEDULED") {
			return;
		}
		if (!/^\d{4}-\d{2}-\d{2}$/.test(val.scheduledDate)) {
			ctx.addIssue({
				code: "custom",
				path: ["scheduledDate"],
				message: "กรุณาระบุวันที่ต้องการส่งข้อความ",
			});
			return;
		}
		const minute = Number(val.scheduledMinuteOfDay);
		if (!Number.isFinite(minute) || minute < 0 || minute >= 24 * 60) {
			ctx.addIssue({
				code: "custom",
				path: ["scheduledMinuteOfDay"],
				message: "กรุณาเลือกเวลาที่ต้องการส่งข้อความ",
			});
			return;
		}
		const scheduledIso = buildBangkokIsoDateTime(val.scheduledDate, minute);
		if (Date.parse(scheduledIso) <= Date.now()) {
			ctx.addIssue({
				code: "custom",
				path: ["scheduledMinuteOfDay"],
				message: "เวลาที่ตั้งส่งล่วงหน้าต้องเป็นเวลาในอนาคต",
			});
		}
	});
export type AppointmentDetailReminderFormValues = z.infer<
	typeof appointmentDetailReminderFormSchema
>;

export const INITIAL_APPOINTMENT_DETAIL_REMINDER_VALUES: AppointmentDetailReminderFormValues =
	{
		reminderType: "BEFORE_APPOINTMENT",
		channel: "LINE_OA",
		scheduleMode: "IMMEDIATE",
		scheduledDate: "",
		scheduledMinuteOfDay: "540",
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
