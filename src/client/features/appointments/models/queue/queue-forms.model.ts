import { z } from "zod";
import type { CoreSpeciesGroupDto } from "#/shared/schemas/core.schema";
import { coreSpeciesGroupSchema } from "#/shared/schemas/core.schema";
import {
	getTodayBangkokIsoDate,
	ownerGenderSchema,
} from "#/shared/schemas/owners.schema";
import { queuePriorityLevelSchema } from "#/shared/schemas/queues/queue-enums.schema";
import {
	completeEmergencyProfileInputSchema,
	createEmergencyWalkInInputSchema,
	queueCancellationReasonSchema,
	queueVisitReasonSchema,
} from "#/shared/schemas/queues/queue-inputs.schema";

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

export const walkInEmergencyFormSchema = z.object({
	ownerName: createEmergencyWalkInInputSchema.shape.ownerName,
	phoneNumber: createEmergencyWalkInInputSchema.shape.phoneNumber,
	petName: createEmergencyWalkInInputSchema.shape.petName,
	speciesGroup: coreSpeciesGroupSchema,
	visitReason: queueVisitReasonSchema,
	veterinarianId: z.string(),
	notes: queueFormNotesSchema,
	verbalPrivacyAccepted: z.boolean().refine((accepted) => accepted, {
		message: "กรุณายืนยันการรับทราบสิทธิ์ PDPA ทางวาจาสำหรับกรณีฉุกเฉิน",
	}),
});
export type WalkInEmergencyFormValues = z.infer<
	typeof walkInEmergencyFormSchema
>;

export const INITIAL_WALK_IN_EMERGENCY_VALUES: WalkInEmergencyFormValues = {
	ownerName: "",
	phoneNumber: "",
	petName: "",
	speciesGroup: "CANINE",
	visitReason: "",
	veterinarianId: "UNASSIGNED",
	notes: "",
	verbalPrivacyAccepted: true,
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

export const queueCompleteProfileFormSchema = z
	.object({
		isJuristicOwner: z.boolean(),
		lastName: z.string().trim().max(255, "นามสกุลต้องไม่เกิน 255 ตัวอักษร"),
		taxId: completeEmergencyProfileInputSchema.shape.taxId,
		dateOfBirth: z.string().trim(),
		gender: ownerGenderSchema,
		addressLine: completeEmergencyProfileInputSchema.shape.addressLine,
		subdistrict: completeEmergencyProfileInputSchema.shape.subdistrict,
		district: completeEmergencyProfileInputSchema.shape.district,
		province: completeEmergencyProfileInputSchema.shape.province,
		postalCode: completeEmergencyProfileInputSchema.shape.postalCode,
		appointmentConsent: z.boolean(),
	})
	.superRefine((values, ctx) => {
		if (!values.isJuristicOwner && values.lastName.trim().length === 0) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณากรอกนามสกุลเจ้าของสัตว์",
				path: ["lastName"],
			});
		}
		if (!values.isJuristicOwner && values.dateOfBirth.trim().length > 0) {
			const parsed = z.iso.date().safeParse(values.dateOfBirth.trim());
			if (!parsed.success) {
				ctx.addIssue({
					code: "custom",
					message: "รูปแบบวันเกิดไม่ถูกต้อง",
					path: ["dateOfBirth"],
				});
			} else if (parsed.data > getTodayBangkokIsoDate()) {
				ctx.addIssue({
					code: "custom",
					message: "วันเกิดต้องไม่เกินวันปัจจุบัน",
					path: ["dateOfBirth"],
				});
			}
		}
	});
export type QueueCompleteProfileFormValues = z.infer<
	typeof queueCompleteProfileFormSchema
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

export const EMERGENCY_SPECIES_OPTIONS: readonly {
	value: CoreSpeciesGroupDto;
	label: string;
}[] = [
	{ value: "CANINE", label: "สุนัข" },
	{ value: "FELINE", label: "แมว" },
	{ value: "RABBIT", label: "กระต่าย" },
	{ value: "HAMSTER", label: "แฮมสเตอร์" },
	{ value: "AVIAN", label: "นก" },
	{ value: "SNAKE", label: "งู" },
	{ value: "TURTLE", label: "เต่า" },
	{ value: "EXOTIC", label: "สัตว์พิเศษ" },
];
