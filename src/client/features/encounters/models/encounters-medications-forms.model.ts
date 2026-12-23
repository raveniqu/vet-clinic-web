import { z } from "zod";
import {
	ENCOUNTER_DOSAGE_INSTRUCTION_MAX_LENGTH,
	ENCOUNTER_FREQUENCY_MAX_LENGTH,
	ENCOUNTER_IN_CLINIC_MED_NOTES_MAX_LENGTH,
	ENCOUNTER_PRESCRIPTION_CANCEL_REASON_MAX_LENGTH,
	ENCOUNTER_PRESCRIPTION_NOTES_MAX_LENGTH,
	ENCOUNTER_SERVICE_CHARGE_NOTES_MAX_LENGTH,
} from "#/shared/schemas/encounters/encounter-inputs.schema";

export const clinicServiceChargeFormSchema = z.object({
	serviceCatalogId: z.string().trim().min(1, "กรุณาเลือกรายการบริการหรือหัตถการ"),
	quantity: z
		.string()
		.trim()
		.min(1, "กรุณาระบุจำนวนครั้ง")
		.refine((value) => {
			const parsed = Number(value);
			return Number.isFinite(parsed) && parsed > 0 && parsed <= 99;
		}, "กรุณาระบุจำนวนระหว่าง 0.5 ถึง 99 ครั้ง"),
	notes: z
		.string()
		.trim()
		.max(
			ENCOUNTER_SERVICE_CHARGE_NOTES_MAX_LENGTH,
			"หมายเหตุต้องไม่เกิน 500 ตัวอักษร",
		),
});
export type ClinicServiceChargeFormValues = z.infer<
	typeof clinicServiceChargeFormSchema
>;

export const INITIAL_CLINIC_SERVICE_CHARGE_FORM_VALUES: ClinicServiceChargeFormValues =
	{
		serviceCatalogId: "",
		quantity: "1",
		notes: "",
	};

export const inClinicMedicationFormSchema = z.object({
	productId: z.string().trim().min(1, "กรุณาเลือกยาหรือเวชภัณฑ์จากทะเบียนสินค้า"),
	qtyUsed: z
		.string()
		.trim()
		.min(1, "กรุณาระบุปริมาณที่ใช้จริง")
		.refine((value) => {
			const parsed = Number(value);
			return Number.isFinite(parsed) && parsed > 0 && parsed <= 10_000;
		}, "กรุณาระบุปริมาณที่มากกว่า 0 และไม่เกิน 10,000 หน่วย"),
	isBillable: z.boolean(),
	notes: z
		.string()
		.trim()
		.max(
			ENCOUNTER_IN_CLINIC_MED_NOTES_MAX_LENGTH,
			"หมายเหตุต้องไม่เกิน 500 ตัวอักษร",
		),
});
export type InClinicMedicationFormValues = z.infer<
	typeof inClinicMedicationFormSchema
>;

export const INITIAL_IN_CLINIC_MEDICATION_FORM_VALUES: InClinicMedicationFormValues =
	{
		productId: "",
		qtyUsed: "1",
		isBillable: true,
		notes: "",
	};

export const prescriptionFormItemSchema = z.object({
	localKey: z.string(),
	productId: z.string().trim().min(1, "กรุณาเลือกตัวยาจากทะเบียนคลังยา"),
	orderedQty: z
		.string()
		.trim()
		.min(1, "กรุณาระบุจำนวนสั่งจ่าย")
		.refine((value) => {
			const parsed = Number(value);
			return Number.isFinite(parsed) && parsed > 0 && parsed <= 10_000;
		}, "จำนวนสั่งจ่ายต้องมากกว่า 0 และไม่เกิน 10,000 หน่วย"),
	dosageInstruction: z
		.string()
		.trim()
		.min(1, "กรุณาระบุขนาดและวิธีใช้ยาสำหรับจัดทำฉลากยา")
		.max(
			ENCOUNTER_DOSAGE_INSTRUCTION_MAX_LENGTH,
			"คำสั่งวิธีใช้ยาต้องไม่เกิน 500 ตัวอักษร",
		),
	frequency: z
		.string()
		.trim()
		.max(ENCOUNTER_FREQUENCY_MAX_LENGTH, "ความถี่การใช้ยาต้องไม่เกิน 100 ตัวอักษร"),
	durationDays: z
		.string()
		.trim()
		.refine((value) => {
			if (!value) return true;
			const parsed = Number(value);
			return Number.isInteger(parsed) && parsed > 0 && parsed <= 365;
		}, "ระยะเวลาต้องเป็นจำนวนวันเต็ม 1 ถึง 365 วัน"),
	notes: z
		.string()
		.trim()
		.max(
			ENCOUNTER_IN_CLINIC_MED_NOTES_MAX_LENGTH,
			"หมายเหตุรายการยาต้องไม่เกิน 500 ตัวอักษร",
		),
});
export type PrescriptionFormItemValues = z.infer<
	typeof prescriptionFormItemSchema
>;

export const prescriptionOrderFormSchema = z.object({
	notes: z
		.string()
		.trim()
		.max(
			ENCOUNTER_PRESCRIPTION_NOTES_MAX_LENGTH,
			"หมายเหตุใบสั่งยาต้องไม่เกิน 1,000 ตัวอักษร",
		),
	items: z
		.array(prescriptionFormItemSchema)
		.min(1, "กรุณาระบุรายการยาอย่างน้อย 1 รายการ"),
});
export type PrescriptionOrderFormValues = z.infer<
	typeof prescriptionOrderFormSchema
>;

export function createEmptyPrescriptionFormItem(
	localKey: string,
): PrescriptionFormItemValues {
	return {
		localKey,
		productId: "",
		orderedQty: "1",
		dosageInstruction: "",
		frequency: "",
		durationDays: "",
		notes: "",
	};
}

export const cancelPrescriptionFormSchema = z.object({
	cancellationReason: z
		.string()
		.trim()
		.min(1, "กรุณาระบุเหตุผลในการยกเลิก")
		.max(
			ENCOUNTER_PRESCRIPTION_CANCEL_REASON_MAX_LENGTH,
			"เหตุผลในการยกเลิกต้องไม่เกิน 500 ตัวอักษร",
		),
});
export type CancelPrescriptionFormValues = z.infer<
	typeof cancelPrescriptionFormSchema
>;

export const PRESCRIPTION_FREQUENCY_PRESETS: readonly string[] = [
	"วันละ 1 ครั้ง",
	"วันละ 2 ครั้ง เช้า-เย็น",
	"วันละ 3 ครั้ง หลังอาหาร",
	"ทุก 12 ชั่วโมง",
	"ให้ตามอาการเมื่อมีไข้หรือปวด",
];

export const PRESCRIPTION_DURATION_PRESETS: readonly string[] = [
	"3",
	"5",
	"7",
	"14",
];

export const CANCEL_PRESCRIPTION_REASON_PRESETS: readonly string[] = [
	"ปรับแผนการรักษาก่อนจัดจ่าย",
	"เจ้าของขอลดหรือรับยาบางรายการก่อน",
	"เปลี่ยนชนิดยาเพื่อหลีกเลี่ยงอาการแพ้",
	"สั่งรายการยาซ้ำซ้อน",
];

export type PrescriptionStatusFilter = "ALL" | "PENDING" | "ARCHIVE";
