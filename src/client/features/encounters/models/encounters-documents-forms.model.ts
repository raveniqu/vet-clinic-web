import { z } from "zod";
import { appointmentFollowUpTypeSchema } from "#/shared/schemas/appointments/appointment-enums.schema";
import {
	encounterAmendmentTargetSectionSchema,
	encounterDocumentTypeSchema,
} from "#/shared/schemas/encounters/encounter-enums.schema";
import {
	ENCOUNTER_AMENDMENT_CONTENT_MAX_LENGTH,
	ENCOUNTER_AMENDMENT_REASON_MAX_LENGTH,
	ENCOUNTER_FOLLOW_UP_NOTES_MAX_LENGTH,
	ENCOUNTER_FOLLOW_UP_REASON_MAX_LENGTH,
	ENCOUNTER_MEDICAL_DOCUMENT_SUMMARY_MAX_LENGTH,
	ENCOUNTER_MEDICAL_DOCUMENT_TITLE_MAX_LENGTH,
	ENCOUNTER_REFERRAL_HOSPITAL_MAX_LENGTH,
} from "#/shared/schemas/encounters/encounter-inputs.schema";

export type EncounterFollowUpsFilter =
	| "ALL"
	| "PENDING"
	| "SCHEDULED"
	| "COMPLETED"
	| "CANCELLED";

export const ENCOUNTER_FOLLOW_UPS_FILTER_ORDER: readonly EncounterFollowUpsFilter[] =
	["ALL", "PENDING", "SCHEDULED", "COMPLETED", "CANCELLED"];

export const ENCOUNTER_FOLLOW_UPS_FILTER_LABELS: Readonly<
	Record<EncounterFollowUpsFilter, string>
> = {
	ALL: "ทั้งหมด",
	PENDING: "รอนัดหมาย",
	SCHEDULED: "ลงนัดหมายแล้ว",
	COMPLETED: "ติดตามผลแล้ว",
	CANCELLED: "ยกเลิกแล้ว",
};

export const FOLLOW_UP_TYPE_ORDER = appointmentFollowUpTypeSchema.options;

export const FOLLOW_UP_TYPE_LABELS: Readonly<
	Record<(typeof FOLLOW_UP_TYPE_ORDER)[number], string>
> = {
	RECHECK: "นัดตรวจซ้ำ",
	SUTURE_REMOVAL: "นัดตัดไหม",
	LAB_RECHECK: "นัดตรวจผลซ้ำ",
	VACCINE_NEXT: "นัดวัคซีนเข็มถัดไป",
	PHONE_CHECK: "โทรติดตามอาการ",
};

export const FOLLOW_UP_TYPE_DESCRIPTIONS: Readonly<
	Record<(typeof FOLLOW_UP_TYPE_ORDER)[number], string>
> = {
	RECHECK: "นัดพบสัตวแพทย์เพื่อตรวจประเมินอาการและแผลซ้ำตามกำหนด",
	SUTURE_REMOVAL: "นัดตรวจความเรียบร้อยของแผลผ่าตัดและตัดไหม",
	LAB_RECHECK: "นัดฟังผลตรวจทางห้องปฏิบัติการหรือตรวจค่าเลือดติดตามอาการ",
	VACCINE_NEXT: "นัดหมายเข้ารับวัคซีนเข็มกระตุ้นหรือโปรแกรมป้องกันโรค",
	PHONE_CHECK: "นัดหมายให้ทีมคลินิกโทรสอบถามอาการหลังรับยาโดยไม่ต้องพาสัตว์มา",
};

export const DOCUMENT_TYPE_ORDER = encounterDocumentTypeSchema.options;

export const DOCUMENT_TYPE_TOGGLE_LABELS: Readonly<
	Record<(typeof DOCUMENT_TYPE_ORDER)[number], string>
> = {
	DISCHARGE_SUMMARY: "สรุปการรักษา",
	REFERRAL_LETTER: "ใบส่งตัวรักษาต่อ",
	HEALTH_CERTIFICATE: "ใบรับรองสุขภาพ",
	VACCINATION_CERTIFICATE: "ใบรับรองวัคซีน",
	MEDICAL_REPORT: "รายงานประวัติรักษา",
};

export const DOCUMENT_TYPE_DESCRIPTIONS: Readonly<
	Record<(typeof DOCUMENT_TYPE_ORDER)[number], string>
> = {
	HEALTH_CERTIFICATE: "รับรองผลการตรวจสุขภาพสัตว์เลี้ยงและการคัดกรองทั่วไป",
	VACCINATION_CERTIFICATE: "รับรองรายการวัคซีนและการป้องกันโรคที่ได้รับ",
	REFERRAL_LETTER: "สรุปสัญญาณชีพ อาการ ยา และผลตรวจเพื่อส่งต่อโรงพยาบาลสัตว์",
	DISCHARGE_SUMMARY: "สรุปการรักษา ยากลับบ้าน และคำแนะนำการดูแลต่อเนื่อง",
	MEDICAL_REPORT: "รายงานประวัติการตรวจรักษาและผลวินิจฉัยฉบับสมบูรณ์",
};

export const AMENDMENT_TARGET_SECTION_ORDER =
	encounterAmendmentTargetSectionSchema.options;

export const AMENDMENT_TARGET_SECTION_LABELS: Readonly<
	Record<(typeof AMENDMENT_TARGET_SECTION_ORDER)[number], string>
> = {
	CLINICAL_NOTE: "บันทึกอาการและการตรวจรักษา",
	VITAL_SIGNS: "สัญญาณชีพแรกรับ",
	DIAGNOSIS: "คำวินิจฉัยโรค",
	PRESCRIPTION: "ใบสั่งยา",
	SURGERY_RECORD: "บันทึกการผ่าตัดและหัตถการ",
	OTHER: "ข้อมูลเวชระเบียนอื่น ๆ",
};

export const AMENDMENT_TARGET_SECTION_DESCRIPTIONS: Readonly<
	Record<(typeof AMENDMENT_TARGET_SECTION_ORDER)[number], string>
> = {
	CLINICAL_NOTE: "เพิ่มเติมประวัติการซักถาม ผลการตรวจร่างกาย หรือแผนการดูแลหลังปิดเคส",
	VITAL_SIGNS: "ชี้แจงหรือเพิ่มเติมค่าสัญญาณชีพและการประเมินแรกรับ",
	DIAGNOSIS: "ปรับปรุงหรือเพิ่มเติมคำวินิจฉัยหลังได้ผลยืนยันเพิ่มเติม",
	PRESCRIPTION: "บันทึกเหตุผลการปรับคำแนะนำหรือขนาดยาที่แจ้งเจ้าของเพิ่มเติม",
	SURGERY_RECORD: "เพิ่มเติมรายละเอียดหลังผ่าตัด การพักฟื้น หรือการดูแลแผล",
	OTHER: "บันทึกแก้ไขเพิ่มเติมในหัวข้ออื่น ๆ เช่น อาการไม่พึงประสงค์หลังจำหน่าย",
};

export const FOLLOW_UP_DATE_OFFSET_PRESETS: readonly {
	readonly label: string;
	readonly offsetDays: number;
}[] = [
	{ label: "วันพรุ่งนี้", offsetDays: 1 },
	{ label: "อีก 3 วัน", offsetDays: 3 },
	{ label: "อีก 7 วัน (1 สัปดาห์)", offsetDays: 7 },
	{ label: "อีก 14 วัน (2 สัปดาห์)", offsetDays: 14 },
];

export const FOLLOW_UP_REASON_PRESETS: readonly string[] = [
	"นัดตรวจติดตามอาการและประเมินการตอบสนองต่อยา",
	"นัดตัดไหมแผลผ่าตัดและตรวจความเรียบร้อยของแผล",
	"นัดฟังผลตรวจทางห้องปฏิบัติการและประเมินค่าเลือดซ้ำ",
	"โทรสอบถามอาการ การกินอาหาร และผลข้างเคียงหลังเริ่มยา",
];

export const FOLLOW_UP_COMPLETE_PRESETS: readonly string[] = [
	"เจ้าของพามาตรวจติดตามตามกำหนด อาการดีขึ้นเป็นลำดับ",
	"โทรติดตามอาการแล้ว สัตว์กินอาหารได้ปกติ ไม่มีอาเจียนหรือซึม",
	"แผลผ่าตัดแห้งสนิทดี ตัดไหมเรียบร้อย ไม่พบภาวะแทรกซ้อน",
];

export const FOLLOW_UP_CANCEL_PRESETS: readonly string[] = [
	"เจ้าของแจ้งว่าอาการหายเป็นปกติแล้ว ไม่สะดวกเข้ามาตรวจซ้ำ",
	"เปลี่ยนแผนการรักษาหรือย้ายไปรับบริการที่สถานพยาบาลอื่น",
	"บันทึกซ้ำกับรายการติดตามผลหรือแผนวัคซีนอื่นในระบบ",
];

export const COMMON_REFERRAL_HOSPITALS: readonly string[] = [
	"โรงพยาบาลสัตว์ 24 ชั่วโมง",
	"โรงพยาบาลสัตว์มหาวิทยาลัยเกษตรศาสตร์ บางเขน",
	"โรงพยาบาลสัตว์จุฬาลงกรณ์มหาวิทยาลัย",
	"ศูนย์ส่งต่อสัตวแพทย์เฉพาะทางใกล้เคียง",
];

export const CLINICAL_AMENDMENT_REASON_PRESETS: readonly string[] = [
	"ได้รับผลตรวจทางห้องปฏิบัติการภายนอกเพิ่มเติมหลังลงนามปิดเคส",
	"เจ้าของโทรศัพท์แจ้งอาการหรือข้อมูลเพิ่มเติมหลังจำหน่ายกลับบ้าน",
	"เพิ่มเติมรายละเอียดคำแนะนำการดูแลและการปรับขนาดยาหลังปิดเคส",
];

export const followUpSheetFormSchema = z.object({
	followUpType: appointmentFollowUpTypeSchema,
	recommendedDate: z.iso.date("กรุณาระบุวันที่แนะนำสำหรับติดตามผล"),
	reason: z
		.string()
		.trim()
		.min(3, "กรุณาระบุเหตุผลหรือรายละเอียดการติดตามผลอย่างน้อย 3 ตัวอักษร")
		.max(ENCOUNTER_FOLLOW_UP_REASON_MAX_LENGTH),
});
export type FollowUpSheetFormValues = z.infer<typeof followUpSheetFormSchema>;

export const followUpActionDialogFormSchema = z.object({
	note: z
		.string()
		.trim()
		.max(ENCOUNTER_FOLLOW_UP_NOTES_MAX_LENGTH, "ข้อความต้องไม่เกิน 500 ตัวอักษร"),
});
export type FollowUpActionDialogFormValues = z.infer<
	typeof followUpActionDialogFormSchema
>;

export const medicalDocumentSheetFormSchema = z
	.object({
		documentType: encounterDocumentTypeSchema,
		referredHospitalName: z
			.string()
			.trim()
			.max(ENCOUNTER_REFERRAL_HOSPITAL_MAX_LENGTH),
		title: z
			.string()
			.trim()
			.min(3, "กรุณาระบุหัวเรื่องเอกสารทางการแพทย์")
			.max(ENCOUNTER_MEDICAL_DOCUMENT_TITLE_MAX_LENGTH),
		contentSummary: z
			.string()
			.trim()
			.min(10, "กรุณาระบุเนื้อหาสรุปของเอกสารอย่างน้อย 10 ตัวอักษร")
			.max(ENCOUNTER_MEDICAL_DOCUMENT_SUMMARY_MAX_LENGTH),
	})
	.superRefine((data, ctx) => {
		if (
			data.documentType === "REFERRAL_LETTER" &&
			data.referredHospitalName.trim().length < 2
		) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาระบุชื่อโรงพยาบาลสัตว์ปลายทางสำหรับใบส่งตัวรักษาต่อ",
				path: ["referredHospitalName"],
			});
		}
	});
export type MedicalDocumentSheetFormValues = z.infer<
	typeof medicalDocumentSheetFormSchema
>;

export const clinicalAmendmentSheetFormSchema = z.object({
	targetSection: encounterAmendmentTargetSectionSchema,
	amendmentReason: z
		.string()
		.trim()
		.min(5, "กรุณาระบุเหตุผลในการบันทึกแก้ไขเพิ่มเติมอย่างน้อย 5 ตัวอักษร")
		.max(ENCOUNTER_AMENDMENT_REASON_MAX_LENGTH),
	amendmentContent: z
		.string()
		.trim()
		.min(5, "กรุณาระบุเนื้อหาที่แก้ไขเพิ่มเติมอย่างน้อย 5 ตัวอักษร")
		.max(ENCOUNTER_AMENDMENT_CONTENT_MAX_LENGTH),
});
export type ClinicalAmendmentSheetFormValues = z.infer<
	typeof clinicalAmendmentSheetFormSchema
>;
