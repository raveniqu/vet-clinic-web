import { z } from "zod";
import {
	diagnosticAbnormalFlagSchema,
	diagnosticAttachmentMimeTypeSchema,
	diagnosticExecutionModeSchema,
} from "#/shared/schemas/encounters/encounter-enums.schema";
import {
	ENCOUNTER_DIAGNOSTIC_ATTACHMENT_MAX_BYTES,
	ENCOUNTER_DIAGNOSTIC_CANCEL_REASON_MAX_LENGTH,
	ENCOUNTER_DIAGNOSTIC_EXTERNAL_LAB_MAX_LENGTH,
	ENCOUNTER_DIAGNOSTIC_INDICATION_MAX_LENGTH,
	ENCOUNTER_DIAGNOSTIC_NOTES_MAX_LENGTH,
	ENCOUNTER_DIAGNOSTIC_PARAMETER_NAME_MAX_LENGTH,
	ENCOUNTER_DIAGNOSTIC_REF_RANGE_MAX_LENGTH,
	ENCOUNTER_DIAGNOSTIC_RESULT_VALUE_MAX_LENGTH,
	ENCOUNTER_DIAGNOSTIC_UNIT_MAX_LENGTH,
} from "#/shared/schemas/encounters/encounter-inputs.schema";

export type DiagnosticOrdersFilter =
	| "ALL"
	| "IN_PROGRESS_FLOW"
	| "RESULT_READY"
	| "REVIEWED"
	| "CANCELLED";

export const diagnosticOrderSelectionItemSchema = z
	.object({
		diagnosticCatalogId: z.int().positive(),
		executionMode: diagnosticExecutionModeSchema,
		clinicalIndication: z
			.string()
			.trim()
			.max(
				ENCOUNTER_DIAGNOSTIC_INDICATION_MAX_LENGTH,
				"ข้อบ่งชี้ทางคลินิกต้องไม่เกิน 500 ตัวอักษร",
			),
		externalLabName: z
			.string()
			.trim()
			.max(
				ENCOUNTER_DIAGNOSTIC_EXTERNAL_LAB_MAX_LENGTH,
				"ชื่อห้องปฏิบัติการภายนอกต้องไม่เกิน 200 ตัวอักษร",
			),
	})
	.superRefine((item, ctx) => {
		if (
			item.executionMode === "OUTSOURCED" &&
			item.externalLabName.trim().length === 0
		) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาระบุชื่อห้องปฏิบัติการภายนอกสำหรับรายการส่งตรวจนอกคลินิก",
				path: ["externalLabName"],
			});
		}
	});
export type DiagnosticOrderSelectionItemValues = z.infer<
	typeof diagnosticOrderSelectionItemSchema
>;

export const diagnosticOrderFormSchema = z.object({
	items: z
		.array(diagnosticOrderSelectionItemSchema)
		.min(1, "กรุณาเลือกรายการตรวจวินิจฉัยอย่างน้อย 1 รายการ")
		.max(20, "สั่งตรวจได้สูงสุด 20 รายการต่อครั้ง"),
});
export type DiagnosticOrderFormValues = z.infer<
	typeof diagnosticOrderFormSchema
>;

export const diagnosticResultRowFormSchema = z.object({
	localKey: z.string(),
	parameterName: z
		.string()
		.trim()
		.min(1, "กรุณาระบุชื่อพารามิเตอร์")
		.max(
			ENCOUNTER_DIAGNOSTIC_PARAMETER_NAME_MAX_LENGTH,
			"ชื่อพารามิเตอร์ต้องไม่เกิน 150 ตัวอักษร",
		),
	resultValue: z
		.string()
		.trim()
		.min(1, "กรุณาระบุค่าผลตรวจ")
		.max(
			ENCOUNTER_DIAGNOSTIC_RESULT_VALUE_MAX_LENGTH,
			"ค่าผลตรวจต้องไม่เกิน 200 ตัวอักษร",
		),
	unit: z
		.string()
		.trim()
		.max(ENCOUNTER_DIAGNOSTIC_UNIT_MAX_LENGTH, "หน่วยวัดต้องไม่เกิน 50 ตัวอักษร"),
	referenceRange: z
		.string()
		.trim()
		.max(
			ENCOUNTER_DIAGNOSTIC_REF_RANGE_MAX_LENGTH,
			"ค่าอ้างอิงต้องไม่เกิน 100 ตัวอักษร",
		),
	abnormalFlag: diagnosticAbnormalFlagSchema,
	interpretationNotes: z
		.string()
		.trim()
		.max(
			ENCOUNTER_DIAGNOSTIC_NOTES_MAX_LENGTH,
			"หมายเหตุแปลผลต้องไม่เกิน 2,000 ตัวอักษร",
		),
	isCustomParameter: z.boolean(),
});
export type DiagnosticResultRowFormValues = z.infer<
	typeof diagnosticResultRowFormSchema
>;

export const diagnosticAttachmentDraftSchema = z.object({
	localKey: z.string(),
	attachmentId: z.int().positive().nullable(),
	fileName: z.string().trim().min(1).max(255),
	mimeType: diagnosticAttachmentMimeTypeSchema,
	fileSizeBytes: z
		.int()
		.positive()
		.max(ENCOUNTER_DIAGNOSTIC_ATTACHMENT_MAX_BYTES),
	fileUrl: z.string().trim().min(1),
});
export type DiagnosticAttachmentDraftValues = z.infer<
	typeof diagnosticAttachmentDraftSchema
>;

export const diagnosticResultFormSchema = z
	.object({
		results: z.array(diagnosticResultRowFormSchema),
		attachments: z.array(diagnosticAttachmentDraftSchema),
		summaryNotes: z
			.string()
			.trim()
			.max(
				ENCOUNTER_DIAGNOSTIC_NOTES_MAX_LENGTH,
				"คำอ่านภาพและสรุปผลตรวจต้องไม่เกิน 2,000 ตัวอักษร",
			),
	})
	.superRefine((data, ctx) => {
		const hasResults = data.results.length > 0;
		const hasAttachments = data.attachments.length > 0;
		const hasSummary = data.summaryNotes.trim().length > 0;
		if (!hasResults && !hasAttachments && !hasSummary) {
			ctx.addIssue({
				code: "custom",
				message:
					"กรุณากรอกค่าผลตรวจอย่างน้อย 1 พารามิเตอร์ แนบไฟล์ หรือระบุคำอ่านสรุปผลตรวจ",
				path: ["summaryNotes"],
			});
		}
	});
export type DiagnosticResultFormValues = z.infer<
	typeof diagnosticResultFormSchema
>;

export const diagnosticReviewFormSchema = z.object({
	reviewSummaryNotes: z
		.string()
		.trim()
		.max(
			ENCOUNTER_DIAGNOSTIC_NOTES_MAX_LENGTH,
			"คำอ่านและสรุปผลตรวจต้องไม่เกิน 2,000 ตัวอักษร",
		),
});
export type DiagnosticReviewFormValues = z.infer<
	typeof diagnosticReviewFormSchema
>;

export const diagnosticCancelFormSchema = z.object({
	cancellationReason: z
		.string()
		.trim()
		.min(3, "กรุณาระบุเหตุผลในการยกเลิกอย่างน้อย 3 ตัวอักษร")
		.max(
			ENCOUNTER_DIAGNOSTIC_CANCEL_REASON_MAX_LENGTH,
			"เหตุผลในการยกเลิกต้องไม่เกิน 500 ตัวอักษร",
		),
});
export type DiagnosticCancelFormValues = z.infer<
	typeof diagnosticCancelFormSchema
>;

export const DIAGNOSTIC_CANCEL_REASON_PRESETS: readonly string[] = [
	"เจ้าของสัตว์ไม่ประสงค์ส่งตรวจ",
	"เปลี่ยนแผนการตรวจตามอาการใหม่",
	"สั่งรายการตรวจซ้ำหรือคลาดเคลื่อน",
	"เก็บสิ่งส่งตรวจไม่สำเร็จและยกเลิก",
];

export const DIAGNOSTIC_EXTERNAL_LAB_PRESETS: readonly string[] = [
	"ห้องปฏิบัติการตรวจวินิจฉัยสัตวแพทย์ IDEXX",
	"ห้องปฏิบัติการอ้างอิงเฉพาะทาง VetDx",
	"ศูนย์ตรวจจุลชีววิทยาและเพาะเชื้อ",
];

export function createEmptyCustomDiagnosticResultRow(
	localKey: string,
): DiagnosticResultRowFormValues {
	return {
		localKey,
		parameterName: "",
		resultValue: "",
		unit: "",
		referenceRange: "",
		abnormalFlag: "NORMAL",
		interpretationNotes: "",
		isCustomParameter: true,
	};
}
