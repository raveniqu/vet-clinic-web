import { AlertTriangle, Clock, Siren } from "lucide-react";
import { z } from "zod";
import type { AppFormToggleGroupOption } from "#/client/shared/components/app-form";
import type { QueuePriorityLevelDto } from "#/shared/schemas/queues/queue-enums.schema";
import { queuePriorityLevelSchema } from "#/shared/schemas/queues/queue-enums.schema";
import {
	queueCancellationReasonSchema,
	queueVisitReasonSchema,
} from "#/shared/schemas/queues/queue-inputs.schema";

export const QUEUE_PRIORITY_OPTIONS: readonly AppFormToggleGroupOption<QueuePriorityLevelDto>[] =
	[
		{
			value: "NORMAL",
			label: "ปกติ",
			icon: Clock,
			tone: "primary",
		},
		{
			value: "URGENT",
			label: "เร่งด่วน",
			icon: AlertTriangle,
			tone: "warning",
		},
		{
			value: "EMERGENCY",
			label: "ฉุกเฉิน",
			icon: Siren,
			tone: "destructive",
		},
	];

const queueFormNotesSchema = z
	.string()
	.trim()
	.max(500, "หมายเหตุต้องไม่เกิน 500 ตัวอักษร");

export const walkInIntakeFormSchema = z.object({
	priorityLevel: queuePriorityLevelSchema,
	visitReason: queueVisitReasonSchema,
	veterinarianId: z.string(),
	notes: queueFormNotesSchema,
});
export type WalkInIntakeFormValues = z.infer<typeof walkInIntakeFormSchema>;

export const INITIAL_WALK_IN_INTAKE_VALUES: WalkInIntakeFormValues = {
	priorityLevel: "NORMAL",
	visitReason: "",
	veterinarianId: "UNASSIGNED",
	notes: "",
};

export const queueDetailEditFormSchema = z.object({
	priorityLevel: queuePriorityLevelSchema,
	veterinarianId: z.string(),
	visitReason: queueVisitReasonSchema,
	notes: queueFormNotesSchema,
});
export type QueueDetailEditFormValues = z.infer<
	typeof queueDetailEditFormSchema
>;

export const assignVetFormSchema = z.object({
	veterinarianId: z
		.string()
		.trim()
		.min(1, "กรุณาเลือกสัตวแพทย์ผู้รับผิดชอบก่อนส่งเข้าห้องตรวจ"),
});
export type AssignVetFormValues = z.infer<typeof assignVetFormSchema>;

export const reasonConfirmFormSchema = z.object({
	reason: queueCancellationReasonSchema,
});
export type ReasonConfirmFormValues = z.infer<typeof reasonConfirmFormSchema>;

export const VISIT_REASON_PRESETS: readonly string[] = [
	"ตรวจทั่วไป",
	"ฉีดวัคซีน",
	"ติดตามอาการ",
	"ฉีดยาต่อเนื่อง",
	"อาการฉุกเฉิน",
];

export const CANCEL_REASON_PRESETS: readonly string[] = [
	"เจ้าของขอกลับก่อน (รอนาน)",
	"เจ้าของขอเลื่อนนัดเป็นวันอื่น",
	"ออกเลขคิวซ้ำ / ลงทะเบียนผิดรายการ",
	"ส่งต่อไปโรงพยาบาลสัตว์อื่น",
];

export const NO_SHOW_REASON_PRESETS: readonly string[] = [
	"เลยเวลานัดเกิน 30 นาทีและติดต่อไม่ได้",
	"เจ้าของแจ้งภายหลังว่าไม่สะดวกมาแล้ว",
];
