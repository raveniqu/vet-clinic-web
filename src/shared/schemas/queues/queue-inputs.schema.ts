import { z } from "zod";
import { coreSpeciesGroupSchema } from "../core/core-enums.schema";
import { ownerRegistrationCompletenessSchema } from "../owners/owner-enums.schema";
import { PET_NAME_MAX_LENGTH, petStatusSchema } from "../pets/pet-enums.schema";
import {
	petClinicalSafetySchema,
	petDemographicsSchema,
} from "../pets/pet-responses.schema";
import {
	queuePriorityLevelSchema,
	queueStatusSchema,
} from "./queue-enums.schema";

export const queueVisitReasonSchema = z
	.string()
	.trim()
	.min(1, "กรุณาระบุอาการเบื้องต้นหรือเหตุผลที่มาคลินิก")
	.max(1000, "รายละเอียดต้องไม่เกิน 1,000 ตัวอักษร");

export const queueNotesSchema = z
	.string()
	.trim()
	.max(500, "หมายเหตุต้องไม่เกิน 500 ตัวอักษร")
	.nullable();

export const queueCancellationReasonSchema = z
	.string()
	.trim()
	.min(1, "กรุณาระบุเหตุผลประกอบการดำเนินการ")
	.max(500, "เหตุผลต้องไม่เกิน 500 ตัวอักษร");

export const queuePhoneNumberSchema = z
	.string()
	.trim()
	.regex(/^[0-9]{9,10}$/, "กรุณากรอกเบอร์โทรศัพท์ 9-10 หลักให้ถูกต้อง");

export const queueTaxIdSchema = z
	.string()
	.trim()
	.regex(/^[0-9]{13}$/, "กรุณากรอกเลขประจำตัวประชาชน 13 หลัก");

export const queuePostalCodeSchema = z
	.string()
	.trim()
	.regex(/^[0-9]{5}$/, "กรุณากรอกรหัสไปรษณีย์ 5 หลัก");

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

export const createWalkInQueueInputSchema = z.object({
	petSource: z.enum(["REGISTRY", "EMERGENCY_MOCK"]),
	petSnapshot: walkInPetSnapshotInputSchema,
	priorityLevel: queuePriorityLevelSchema.default("NORMAL"),
	visitReason: queueVisitReasonSchema,
	veterinarianId: z.int().positive().nullable().default(null),
	notes: queueNotesSchema.default(null),
});
export type CreateWalkInQueueInput = z.infer<
	typeof createWalkInQueueInputSchema
>;

export const createEmergencyWalkInInputSchema = z.object({
	ownerId: z.int().positive().optional(),
	petId: z.int().positive().optional(),
	ownerCode: z.string().trim().min(1).max(30).optional(),
	petCode: z.string().trim().min(1).max(30).optional(),
	ownerName: z
		.string()
		.trim()
		.min(1, "กรุณากรอกชื่อเจ้าของหรือผู้นำส่งสัตว์")
		.max(255, "ชื่อเจ้าของต้องไม่เกิน 255 ตัวอักษร"),
	phoneNumber: queuePhoneNumberSchema,
	petName: z
		.string()
		.trim()
		.min(1, "กรุณากรอกชื่อสัตว์เลี้ยง")
		.max(150, "ชื่อสัตว์เลี้ยงต้องไม่เกิน 150 ตัวอักษร"),
	speciesName: z.string().trim().min(1).max(100).optional(),
	speciesGroup: coreSpeciesGroupSchema,
	verbalPrivacyAccepted: z.literal(true, {
		error: "กรุณายืนยันการรับทราบการบันทึกข้อมูลทางวาจาสำหรับกรณีฉุกเฉิน",
	}),
	visitReason: queueVisitReasonSchema,
	veterinarianId: z.int().positive().nullable().default(null),
	notes: queueNotesSchema.default(null),
});
export type CreateEmergencyWalkInInput = z.infer<
	typeof createEmergencyWalkInInputSchema
>;

export const completeEmergencyProfileInputSchema = z.object({
	queueEntryId: z.int().positive(),
	ownerId: z.int().positive(),
	petId: z.int().positive(),
	markComplete: z.boolean().default(true),
	ownerName: z.string().trim().min(1).max(255).optional(),
	ownerPhone: z.string().trim().min(1).max(30).optional(),
	petName: z.string().trim().min(1).max(PET_NAME_MAX_LENGTH).optional(),
	speciesName: z.string().trim().min(1).max(100).optional(),
	speciesGroup: coreSpeciesGroupSchema.optional(),
	breedName: z.string().trim().min(1).max(150).optional(),
	petDemographics: petDemographicsSchema.optional(),
});
export type CompleteEmergencyProfileInput = z.infer<
	typeof completeEmergencyProfileInputSchema
>;

export const checkInAppointmentInputSchema = z.object({
	appointmentId: z.int().positive(),
	priorityLevel: queuePriorityLevelSchema.default("NORMAL"),
	veterinarianId: z.int().positive().nullable().optional(),
	notes: queueNotesSchema.default(null),
});
export type CheckInAppointmentInput = z.infer<
	typeof checkInAppointmentInputSchema
>;

export const markAppointmentNoShowInputSchema = z.object({
	appointmentId: z.int().positive(),
	noShowNotes: queueCancellationReasonSchema,
});
export type MarkAppointmentNoShowInput = z.infer<
	typeof markAppointmentNoShowInputSchema
>;

export const transitionQueueStatusInputSchema = z
	.object({
		queueEntryId: z.int().positive(),
		targetStatus: queueStatusSchema,
		veterinarianId: z.int().positive().nullable().optional(),
		cancellationReason: z.string().trim().max(500).nullable().optional(),
	})
	.superRefine((val, ctx) => {
		if (
			val.targetStatus === "CANCELLED" &&
			(!val.cancellationReason || val.cancellationReason.trim().length === 0)
		) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาระบุสาเหตุการยกเลิกคิว",
				path: ["cancellationReason"],
			});
		}
	});
export type TransitionQueueStatusInput = z.infer<
	typeof transitionQueueStatusInputSchema
>;

export const updateQueueEntryInputSchema = z.object({
	queueEntryId: z.int().positive(),
	priorityLevel: queuePriorityLevelSchema,
	veterinarianId: z.int().positive().nullable(),
	visitReason: queueVisitReasonSchema,
	notes: queueNotesSchema,
});
export type UpdateQueueEntryInput = z.infer<typeof updateQueueEntryInputSchema>;
