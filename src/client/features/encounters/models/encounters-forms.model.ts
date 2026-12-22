import { z } from "zod";
import { encounterTypeSchema } from "#/shared/schemas/encounters/encounter-enums.schema";
import {
	cancelEncounterInputSchema,
	closeEncounterInputSchema,
	ENCOUNTER_CHIEF_COMPLAINT_MAX_LENGTH,
	ENCOUNTER_DISCHARGE_INSTRUCTIONS_MAX_LENGTH,
	encounterChiefComplaintSchema,
	pivotEncounterTypeInputSchema,
} from "#/shared/schemas/encounters/encounter-inputs.schema";

export const CANCEL_ENCOUNTER_REASON_PRESETS: readonly string[] = [
	"เจ้าของขอยกเลิก / ไม่สะดวกรอตรวจ",
	"นำสัตว์เลี้ยงส่งต่อไปโรงพยาบาลอื่น",
	"นัดหมายซ้ำซ้อน / ลงข้อมูลผิดตัว",
	"สัตว์เลี้ยงอาการดีขึ้นก่อนเข้าตรวจ",
];

export const cancelEncounterFormSchema = cancelEncounterInputSchema.pick({
	cancellationReason: true,
});
export type CancelEncounterFormValues = z.infer<
	typeof cancelEncounterFormSchema
>;

export const INITIAL_CANCEL_ENCOUNTER_FORM_VALUES: CancelEncounterFormValues = {
	cancellationReason: "",
};

const positiveNumericIdStringSchema = (message: string) =>
	z
		.string()
		.trim()
		.min(1, message)
		.refine((value) => {
			const parsed = Number(value);
			return Number.isInteger(parsed) && parsed > 0;
		}, message);

export const receiveFromQueueFormSchema = z.object({
	queueEntryId: positiveNumericIdStringSchema("กรุณาเลือกคิวที่ต้องการรับเข้าห้องตรวจ"),
	veterinarianId: positiveNumericIdStringSchema("กรุณาเลือกสัตวแพทย์ผู้รับผิดชอบ"),
	encounterType: encounterTypeSchema,
	chiefComplaint: z
		.string()
		.trim()
		.max(
			ENCOUNTER_CHIEF_COMPLAINT_MAX_LENGTH,
			"อาการสำคัญต้องไม่เกิน 1,000 ตัวอักษร",
		),
});
export type ReceiveFromQueueFormValues = z.infer<
	typeof receiveFromQueueFormSchema
>;

export const INITIAL_RECEIVE_FROM_QUEUE_FORM_VALUES: ReceiveFromQueueFormValues =
	{
		queueEntryId: "",
		veterinarianId: "",
		encounterType: "GENERAL_CONSULTATION",
		chiefComplaint: "",
	};

export const directEmergencyFormSchema = z.object({
	petId: positiveNumericIdStringSchema("กรุณาเลือกสัตว์เลี้ยงก่อนเปิดเคสฉุกเฉิน"),
	veterinarianId: positiveNumericIdStringSchema("กรุณาเลือกสัตวแพทย์ผู้รับผิดชอบ"),
	chiefComplaint: encounterChiefComplaintSchema,
});
export type DirectEmergencyFormValues = z.infer<
	typeof directEmergencyFormSchema
>;

export const INITIAL_DIRECT_EMERGENCY_FORM_VALUES: DirectEmergencyFormValues = {
	petId: "",
	veterinarianId: "",
	chiefComplaint: "",
};

export const closeEncounterFormSchema = z.object({
	dischargeInstructions: closeEncounterInputSchema.shape.dischargeInstructions
		.unwrap()
		.unwrap()
		.or(z.literal(""))
		.refine(
			(val) => val.trim().length <= ENCOUNTER_DISCHARGE_INSTRUCTIONS_MAX_LENGTH,
			"คำแนะนำกลับบ้านต้องไม่เกิน 2,000 ตัวอักษร",
		),
});
export type CloseEncounterFormValues = {
	dischargeInstructions: string;
};

export const INITIAL_CLOSE_ENCOUNTER_FORM_VALUES: CloseEncounterFormValues = {
	dischargeInstructions: "",
};

export const adaptivePivotFormSchema = pivotEncounterTypeInputSchema.pick({
	encounterType: true,
});
export type AdaptivePivotFormValues = z.infer<typeof adaptivePivotFormSchema>;
