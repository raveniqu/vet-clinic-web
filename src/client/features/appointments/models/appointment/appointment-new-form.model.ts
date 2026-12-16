import { z } from "zod";
import type {
	AppointmentSelectedPatientState,
	AppointmentServiceOverridesMap,
} from "#/client/features/appointments/models/appointment/appointment.model";
import { appointmentServiceOverridesMapSchema } from "#/client/features/appointments/models/appointment/appointment.model";
import type { WizardStepNumber } from "#/client/shared/hooks/use-multi-step-form";
import type {
	AppointmentBookingChannelDto,
	AppointmentReminderChannelDto,
	AppointmentTypeDto,
} from "#/shared/schemas/appointments/appointment-enums.schema";
import {
	appointmentBookingChannelSchema,
	appointmentReminderChannelSchema,
	appointmentTypeSchema,
} from "#/shared/schemas/appointments/appointment-enums.schema";

export interface AppointmentNewFormValues extends Record<string, unknown> {
	ownerId: number | null;
	petId: number | null;
	selectedPatient: AppointmentSelectedPatientState | null;
	appointmentType: AppointmentTypeDto;
	appointmentDate: string;
	startMinuteOfDay: string;
	durationMinutes: string;
	veterinarianId: string;
	appointmentReason: string;
	bookingChannel: AppointmentBookingChannelDto;
	internalNotes: string;
	selectedServiceIds: number[];
	serviceOverrides: AppointmentServiceOverridesMap;
	confirmImmediately: boolean;
}

export const INITIAL_APPOINTMENT_NEW_FORM_VALUES: AppointmentNewFormValues = {
	ownerId: null,
	petId: null,
	selectedPatient: null,
	appointmentType: "CONSULTATION",
	appointmentDate: "",
	startMinuteOfDay: "540",
	durationMinutes: "30",
	veterinarianId: "UNASSIGNED",
	appointmentReason: "",
	bookingChannel: "COUNTER",
	internalNotes: "",
	selectedServiceIds: [],
	serviceOverrides: {},
	confirmImmediately: false,
};

export const APPOINTMENT_NEW_STEP_1_SCHEMA = z.object({
	petId: z
		.number({
			error: "กรุณาเลือกเจ้าของสัตว์เลี้ยงและสัตว์เลี้ยงก่อนไปขั้นตอนถัดไป",
		})
		.int()
		.positive("กรุณาเลือกเจ้าของสัตว์เลี้ยงและสัตว์เลี้ยงก่อนไปขั้นตอนถัดไป"),
	appointmentDate: z.iso.date("กรุณาระบุวันที่นัดหมาย"),
	startMinuteOfDay: z.string().trim().min(1, "กรุณาเลือกเวลาเริ่มนัดหมาย"),
	durationMinutes: z.string().trim().min(1, "กรุณาเลือกระยะเวลานัดหมาย"),
	veterinarianId: z.string().trim().min(1),
});

export const APPOINTMENT_NEW_STEP_2_SCHEMA = z.object({
	appointmentType: appointmentTypeSchema,
	selectedServiceIds: z
		.array(z.number().int().positive())
		.min(1, "กรุณาเลือกบริการอย่างน้อย 1 รายการก่อนไปขั้นตอนถัดไป"),
	serviceOverrides: appointmentServiceOverridesMapSchema,
});

export const APPOINTMENT_NEW_STEP_3_SCHEMA = z.object({
	bookingChannel: appointmentBookingChannelSchema,
	appointmentReason: z
		.string()
		.trim()
		.min(1, "กรุณาระบุเหตุผลการนัดหมายหรืออาการเบื้องต้น")
		.max(1000, "เหตุผลต้องไม่เกิน 1,000 ตัวอักษร"),
	internalNotes: z.string().max(1000, "หมายเหตุภายในต้องไม่เกิน 1,000 ตัวอักษร"),
	confirmImmediately: z.boolean(),
});

export const appointmentNewFormFullSchema = z.object({
	ownerId: z.number().int().positive().nullable(),
	petId: z
		.number()
		.int()
		.positive("กรุณาเลือกเจ้าของสัตว์เลี้ยงและสัตว์เลี้ยง")
		.nullable()
		.refine((val) => val !== null && val > 0, {
			message: "กรุณาเลือกเจ้าของสัตว์เลี้ยงและสัตว์เลี้ยง",
		}),
	selectedPatient: z.custom<AppointmentSelectedPatientState | null>(),
	appointmentType: appointmentTypeSchema,
	appointmentDate: z.iso.date("กรุณาระบุวันที่นัดหมาย"),
	startMinuteOfDay: z.string().trim().min(1, "กรุณาเลือกเวลาเริ่มนัดหมาย"),
	durationMinutes: z.string().trim().min(1, "กรุณาเลือกระยะเวลานัดหมาย"),
	veterinarianId: z.string().trim().min(1),
	selectedServiceIds: z
		.array(z.number().int().positive())
		.min(1, "กรุณาเลือกบริการอย่างน้อย 1 รายการ"),
	serviceOverrides: appointmentServiceOverridesMapSchema,
	bookingChannel: appointmentBookingChannelSchema,
	appointmentReason: z
		.string()
		.trim()
		.min(1, "กรุณาระบุเหตุผลการนัดหมายหรืออาการเบื้องต้น")
		.max(1000, "เหตุผลต้องไม่เกิน 1,000 ตัวอักษร"),
	internalNotes: z.string().max(1000, "หมายเหตุภายในต้องไม่เกิน 1,000 ตัวอักษร"),
	confirmImmediately: z.boolean(),
});

export const APPOINTMENT_NEW_STEP_SCHEMAS: Partial<
	Record<WizardStepNumber, z.ZodType>
> & {
	1: z.ZodType;
} = {
	1: APPOINTMENT_NEW_STEP_1_SCHEMA,
	2: APPOINTMENT_NEW_STEP_2_SCHEMA,
	3: APPOINTMENT_NEW_STEP_3_SCHEMA,
};

export function resolveAppointmentNewFieldStep(
	fieldKey: string,
): WizardStepNumber {
	switch (fieldKey) {
		case "ownerId":
		case "petId":
		case "selectedPatient":
		case "appointmentDate":
		case "startMinuteOfDay":
		case "durationMinutes":
		case "veterinarianId":
			return 1;
		case "appointmentType":
		case "selectedServiceIds":
			return 2;
		default:
			return 3;
	}
}

export function parseVeterinarianFieldValue(value: string): number | null {
	if (!value || value === "UNASSIGNED") return null;
	const parsed = Number(value);
	return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export function formatVeterinarianFieldValue(
	veterinarianId: number | null,
): string {
	return veterinarianId !== null ? String(veterinarianId) : "UNASSIGNED";
}

export interface AppointmentRescheduleFormValues
	extends Record<string, unknown> {
	resetConfirmationToPending: boolean;
	sendReminderUpdate: boolean;
	reminderChannel: AppointmentReminderChannelDto;
	rescheduleNotes: string;
}

export const INITIAL_APPOINTMENT_RESCHEDULE_FORM_VALUES: AppointmentRescheduleFormValues =
	{
		resetConfirmationToPending: true,
		sendReminderUpdate: false,
		reminderChannel: "PHONE",
		rescheduleNotes: "",
	};

export const appointmentRescheduleFormSchema = z.object({
	resetConfirmationToPending: z.boolean(),
	sendReminderUpdate: z.boolean(),
	reminderChannel: appointmentReminderChannelSchema,
	rescheduleNotes: z.string().max(500, "หมายเหตุต้องไม่เกิน 500 ตัวอักษร"),
});
