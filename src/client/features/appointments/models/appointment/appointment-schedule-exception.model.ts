import { z } from "zod";
import type { ScheduleExceptionTypeDto } from "#/shared/schemas/appointments/appointment-enums.schema";
import { scheduleExceptionTypeSchema } from "#/shared/schemas/appointments/appointment-enums.schema";

export type ScheduleExceptionIntent = "BLOCK" | "EXTRA_OPEN";

export type ScheduleExceptionSheetTab = "list" | "create";

export type ScheduleExceptionDateScope = "all" | "selectedDate";

export type ScheduleExceptionFilterIntent = "ALL" | ScheduleExceptionIntent;

export interface ScheduleExceptionSheetOpenOptions {
	readonly tab?: ScheduleExceptionSheetTab;
	readonly highlightExceptionId?: number | null;
	readonly prefillDate?: string;
	readonly prefillVetId?: number | null;
	readonly prefillStartMinute?: number;
	readonly prefillEndMinute?: number;
	readonly prefillIntent?: ScheduleExceptionIntent;
	readonly prefillExceptionType?: ScheduleExceptionTypeDto;
	readonly initialDateScope?: ScheduleExceptionDateScope;
}

export interface AppointmentScheduleExceptionFormValues
	extends Record<string, unknown> {
	intent: ScheduleExceptionIntent;
	exceptionType: ScheduleExceptionTypeDto;
	veterinarianId: string;
	exceptionDate: string;
	startMinuteOfDay: string;
	endMinuteOfDay: string;
	reason: string;
}

export const INITIAL_SCHEDULE_EXCEPTION_FORM_VALUES: AppointmentScheduleExceptionFormValues =
	{
		intent: "BLOCK",
		exceptionType: "SURGERY_BLOCK",
		veterinarianId: "",
		exceptionDate: "",
		startMinuteOfDay: String(12 * 60),
		endMinuteOfDay: String(13 * 60),
		reason: "",
	};

export const appointmentScheduleExceptionFormSchema = z
	.object({
		intent: z.enum(["BLOCK", "EXTRA_OPEN"]),
		exceptionType: scheduleExceptionTypeSchema,
		veterinarianId: z.string().trim().min(1, "กรุณาเลือกสัตวแพทย์"),
		exceptionDate: z.iso.date("กรุณาระบุวันที่"),
		startMinuteOfDay: z.string().trim().min(1, "กรุณาเลือกเวลาเริ่มต้น"),
		endMinuteOfDay: z.string().trim().min(1, "กรุณาเลือกเวลาสิ้นสุด"),
		reason: z.string().max(500, "เหตุผล / รายละเอียดต้องไม่เกิน 500 ตัวอักษร"),
	})
	.refine((val) => Number(val.endMinuteOfDay) > Number(val.startMinuteOfDay), {
		message: "เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น",
		path: ["endMinuteOfDay"],
	});
