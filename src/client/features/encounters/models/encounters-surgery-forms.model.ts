import { z } from "zod";
import {
	anesthesiaMonitoringPhaseSchema,
	consentRelationshipToPetSchema,
	surgeryAnesthesiaTypeSchema,
	surgeryProcedureCategorySchema,
} from "#/shared/schemas/encounters/encounter-enums.schema";
import {
	ENCOUNTER_ANESTHESIA_NOTES_MAX_LENGTH,
	ENCOUNTER_CONSENT_PROCEDURE_MAX_LENGTH,
	ENCOUNTER_CONSENT_RISKS_MAX_LENGTH,
	ENCOUNTER_CONSENT_SIGNER_MAX_LENGTH,
	ENCOUNTER_REFERRAL_HOSPITAL_MAX_LENGTH,
	ENCOUNTER_SURGERY_CANCEL_REASON_MAX_LENGTH,
	ENCOUNTER_SURGERY_NAME_MAX_LENGTH,
	ENCOUNTER_SURGERY_TEXT_MAX_LENGTH,
} from "#/shared/schemas/encounters/encounter-inputs.schema";
import { ESTIMATE_NOTES_MAX_LENGTH } from "#/shared/schemas/estimates/estimate-enums.schema";

export type SurgeryRecordsFilter = "ALL" | "ACTIVE" | "COMPLETED" | "CANCELLED";

export interface CostEstimateLineDraftValues {
	readonly clientKey: string;
	readonly itemSourceType: "SERVICE" | "PRODUCT";
	readonly serviceCatalogId: number | null;
	readonly productId: number | null;
	readonly itemNameSnapshot: string;
	readonly quantityText: string;
	readonly unitPriceMinText: string;
	readonly unitPriceMaxText: string;
}

export const costEstimateSheetFormSchema = z.object({
	validUntil: z.string().trim(),
	initialStatus: z.enum(["DRAFT", "PRESENTED", "ACCEPTED"]),
	notes: z
		.string()
		.trim()
		.max(ESTIMATE_NOTES_MAX_LENGTH, "หมายเหตุต้องไม่เกิน 1,000 ตัวอักษร"),
});
export type CostEstimateSheetFormValues = z.infer<
	typeof costEstimateSheetFormSchema
>;

export const treatmentConsentSheetFormSchema = z.object({
	costEstimateId: z.string().trim(),
	procedureSummary: z
		.string()
		.trim()
		.min(3, "กรุณาระบุสรุปหัตถการหรือแผนการผ่าตัด")
		.max(ENCOUNTER_CONSENT_PROCEDURE_MAX_LENGTH),
	risksExplained: z
		.string()
		.trim()
		.min(3, "กรุณาระบุความเสี่ยงและทางเลือกที่อธิบายให้เจ้าของทราบ")
		.max(ENCOUNTER_CONSENT_RISKS_MAX_LENGTH),
	decision: z.enum(["GRANTED", "DECLINED"]),
	signedByName: z
		.string()
		.trim()
		.min(2, "กรุณาระบุชื่อผู้ลงนามในใบยินยอม")
		.max(ENCOUNTER_CONSENT_SIGNER_MAX_LENGTH),
	relationshipToPet: consentRelationshipToPetSchema,
});
export type TreatmentConsentSheetFormValues = z.infer<
	typeof treatmentConsentSheetFormSchema
>;

export const surgeryRecordSheetFormSchema = z.object({
	serviceCatalogId: z.string().trim().min(1, "กรุณาเลือกรายการบริการผ่าตัด"),
	procedureCategory: surgeryProcedureCategorySchema,
	procedureName: z
		.string()
		.trim()
		.min(2, "กรุณาระบุชื่อหัตถการหรือการผ่าตัด")
		.max(ENCOUNTER_SURGERY_NAME_MAX_LENGTH),
	treatmentConsentId: z.string().trim(),
	leadVeterinarianId: z.string().trim().min(1, "กรุณาเลือกสัตวแพทย์ผู้ทำหัตถการ"),
	assistantStaffId: z.string().trim(),
	anesthesiaType: surgeryAnesthesiaTypeSchema,
	anestheticAgentsUsed: z
		.string()
		.trim()
		.max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH),
	operativeFindings: z.string().trim().max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH),
	complications: z.string().trim().max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH),
	recoverySummary: z.string().trim().max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH),
	homeCareInstructions: z
		.string()
		.trim()
		.max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH),
});
export type SurgeryRecordSheetFormValues = z.infer<
	typeof surgeryRecordSheetFormSchema
>;

export const anesthesiaLogSheetFormSchema = z.object({
	phase: anesthesiaMonitoringPhaseSchema,
	heartRateBpm: z.string().trim(),
	respiratoryRateBpm: z.string().trim(),
	spo2Percent: z.string().trim(),
	temperatureC: z.string().trim(),
	notes: z.string().trim().max(ENCOUNTER_ANESTHESIA_NOTES_MAX_LENGTH),
});
export type AnesthesiaLogSheetFormValues = z.infer<
	typeof anesthesiaLogSheetFormSchema
>;

export const surgeryDischargeDialogFormSchema = z.object({
	recoverySummary: z.string().trim().max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH),
	homeCareInstructions: z
		.string()
		.trim()
		.min(3, "กรุณาระบุคำแนะนำการดูแลแผลและอาการที่บ้าน")
		.max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH),
	sutureRemovalDate: z.string().trim(),
});
export type SurgeryDischargeDialogFormValues = z.infer<
	typeof surgeryDischargeDialogFormSchema
>;

export const surgeryReferralDialogFormSchema = z.object({
	referralHospitalName: z
		.string()
		.trim()
		.min(2, "กรุณาระบุชื่อโรงพยาบาลสัตว์ปลายทาง")
		.max(ENCOUNTER_REFERRAL_HOSPITAL_MAX_LENGTH),
	referralReason: z
		.string()
		.trim()
		.min(3, "กรุณาระบุเหตุผลในการส่งต่อ")
		.max(ENCOUNTER_SURGERY_CANCEL_REASON_MAX_LENGTH),
	referralClinicalSummary: z
		.string()
		.trim()
		.max(ENCOUNTER_SURGERY_TEXT_MAX_LENGTH),
});
export type SurgeryReferralDialogFormValues = z.infer<
	typeof surgeryReferralDialogFormSchema
>;

export const surgeryCancelDialogFormSchema = z.object({
	cancellationReason: z
		.string()
		.trim()
		.min(3, "กรุณาระบุเหตุผลในการยกเลิกอย่างน้อย 3 ตัวอักษร")
		.max(ENCOUNTER_SURGERY_CANCEL_REASON_MAX_LENGTH),
});
export type SurgeryCancelDialogFormValues = z.infer<
	typeof surgeryCancelDialogFormSchema
>;

export interface ConsentEvidenceDraft {
	readonly fileName: string;
	readonly mimeType: "application/pdf" | "image/jpeg" | "image/png";
	readonly fileUrl: string;
}

export const SURGERY_CANCEL_REASON_PRESETS: readonly string[] = [
	"เจ้าของขอเลื่อนการผ่าตัดออกไปก่อน",
	"ผลตรวจเลือดก่อนวางยาสลบยังไม่เหมาะสม",
	"สัตว์เลี้ยงมีไข้หรืออาการเปลี่ยนแปลงก่อนเริ่มผ่าตัด",
	"เลือกรูปแบบบันทึกหัตถการผิดพลาด",
];
