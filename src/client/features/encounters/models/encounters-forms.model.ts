import { z } from "zod";
import type { AppFormSelectOption } from "#/client/shared/components/app-form";
import type {
	EncounterDiagnosisTypeDto,
	EncounterMucousMembraneDto,
	EncounterTypeDto,
} from "#/shared/schemas/encounters/encounter-enums.schema";
import {
	encounterDiagnosisTypeSchema,
	encounterTypeSchema,
} from "#/shared/schemas/encounters/encounter-enums.schema";
import type { RecordVitalSignInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import {
	cancelEncounterInputSchema,
	closeEncounterInputSchema,
	ENCOUNTER_CHIEF_COMPLAINT_MAX_LENGTH,
	ENCOUNTER_DIAGNOSIS_NAME_MAX_LENGTH,
	ENCOUNTER_DIAGNOSIS_NOTES_MAX_LENGTH,
	ENCOUNTER_DISCHARGE_INSTRUCTIONS_MAX_LENGTH,
	ENCOUNTER_SOAP_TEXT_MAX_LENGTH,
	ENCOUNTER_VITAL_NOTES_MAX_LENGTH,
	encounterChiefComplaintSchema,
	pivotEncounterTypeInputSchema,
	recordVitalSignInputSchema,
} from "#/shared/schemas/encounters/encounter-inputs.schema";
import { PET_MAX_WEIGHT_KG } from "#/shared/schemas/pets/pet-enums.schema";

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

export const MUCOUS_MEMBRANE_UNSET_VALUE = "NONE" as const;

export const MUCOUS_MEMBRANE_LABEL_MAP: Record<
	EncounterMucousMembraneDto,
	string
> = {
	PINK: "ชมพู (ปกติ)",
	PALE: "ซีด",
	CYANOTIC: "เขียวคล้ำ (ขาดออกซิเจน)",
	ICTERIC: "เหลือง (ดีซ่าน)",
	INJECTED: "แดงจัด (เลือดคั่ง)",
};

export const MUCOUS_MEMBRANE_TOGGLE_OPTIONS: readonly {
	readonly value: EncounterMucousMembraneDto;
	readonly label: string;
}[] = [
	{ value: "PINK", label: MUCOUS_MEMBRANE_LABEL_MAP.PINK },
	{ value: "PALE", label: MUCOUS_MEMBRANE_LABEL_MAP.PALE },
	{ value: "CYANOTIC", label: MUCOUS_MEMBRANE_LABEL_MAP.CYANOTIC },
	{ value: "ICTERIC", label: MUCOUS_MEMBRANE_LABEL_MAP.ICTERIC },
	{ value: "INJECTED", label: MUCOUS_MEMBRANE_LABEL_MAP.INJECTED },
];

export const VITAL_SIGN_NOTES_PRESETS: readonly string[] = [
	"สัตว์เลี้ยงตื่นตัว ผลตรวจอาจสูงเล็กน้อยจากความเครียด",
	"วัดซ้ำหลังพักสงบ 15 นาที",
	"ตรวจขณะได้รับออกซิเจนประคองชีพ",
];

export const MUCOUS_MEMBRANE_SELECT_OPTIONS: readonly AppFormSelectOption[] = [
	{
		value: MUCOUS_MEMBRANE_UNSET_VALUE,
		label: "ยังไม่ระบุ",
	},
	{
		value: "PINK",
		label: MUCOUS_MEMBRANE_LABEL_MAP.PINK,
	},
	{
		value: "PALE",
		label: MUCOUS_MEMBRANE_LABEL_MAP.PALE,
	},
	{
		value: "CYANOTIC",
		label: MUCOUS_MEMBRANE_LABEL_MAP.CYANOTIC,
	},
	{
		value: "ICTERIC",
		label: MUCOUS_MEMBRANE_LABEL_MAP.ICTERIC,
	},
	{
		value: "INJECTED",
		label: MUCOUS_MEMBRANE_LABEL_MAP.INJECTED,
	},
];

export const encounterQuickWeightFormSchema = z.object({
	weightKgInput: z
		.string()
		.trim()
		.min(1, "กรุณาระบุน้ำหนัก")
		.refine((val) => /^\d+(\.\d{1,3})?$/.test(val), {
			message: "น้ำหนักรองรับตัวเลขและทศนิยมไม่เกิน 3 ตำแหน่ง",
		})
		.refine(
			(val) => {
				const parsed = Number(val);
				return (
					Number.isFinite(parsed) && parsed > 0 && parsed <= PET_MAX_WEIGHT_KG
				);
			},
			{ message: `น้ำหนักต้องมากกว่า 0 และไม่เกิน ${PET_MAX_WEIGHT_KG} กก.` },
		),
});
export type EncounterQuickWeightFormValues = z.infer<
	typeof encounterQuickWeightFormSchema
>;

export const INITIAL_ENCOUNTER_QUICK_WEIGHT_FORM_VALUES: EncounterQuickWeightFormValues =
	{
		weightKgInput: "",
	};

export interface VitalSignFormValues {
	temperatureCInput: string;
	heartRateBpmInput: string;
	respiratoryRateBpmInput: string;
	mucousMembrane: string;
	crtSecondsInput: string;
	dehydrationPercentInput: string;
	bcsScoreInput: string;
	painScoreInput: string;
	notes: string;
}

export const INITIAL_VITAL_SIGN_FORM_VALUES: VitalSignFormValues = {
	temperatureCInput: "",
	heartRateBpmInput: "",
	respiratoryRateBpmInput: "",
	mucousMembrane: MUCOUS_MEMBRANE_UNSET_VALUE,
	crtSecondsInput: "",
	dehydrationPercentInput: "",
	bcsScoreInput: "",
	painScoreInput: "",
	notes: "",
};

const VITAL_SCHEMA_FIELD_TO_FORM_FIELD: Readonly<
	Record<string, keyof VitalSignFormValues>
> = {
	temperatureC: "temperatureCInput",
	heartRateBpm: "heartRateBpmInput",
	respiratoryRateBpm: "respiratoryRateBpmInput",
	mucousMembrane: "mucousMembrane",
	crtSeconds: "crtSecondsInput",
	dehydrationPercent: "dehydrationPercentInput",
	bcsScore: "bcsScoreInput",
	painScore: "painScoreInput",
	notes: "notes",
};

function parseOptionalNumberInput(
	rawValue: string,
	fieldName: keyof VitalSignFormValues,
	label: string,
	ctx: z.RefinementCtx,
): number | null {
	const trimmed = rawValue.trim();
	if (trimmed.length === 0) return null;
	const parsed = Number(trimmed);
	if (!Number.isFinite(parsed)) {
		ctx.addIssue({
			code: "custom",
			path: [fieldName],
			message: `${label}ต้องเป็นตัวเลข`,
		});
		return null;
	}
	return parsed;
}

export function buildRecordVitalSignPayloadFromForm(params: {
	values: VitalSignFormValues;
	encounterId: number;
	recordedByStaffId: number;
}): RecordVitalSignInput {
	const parseNum = (raw: string): number | null => {
		const trimmed = raw.trim();
		if (trimmed.length === 0) return null;
		const parsed = Number(trimmed);
		return Number.isFinite(parsed) ? parsed : null;
	};

	const rawMucous = params.values.mucousMembrane.trim();
	const mucousMembrane =
		rawMucous.length > 0 && rawMucous !== MUCOUS_MEMBRANE_UNSET_VALUE
			? (rawMucous as EncounterMucousMembraneDto)
			: null;

	return {
		encounterId: params.encounterId,
		temperatureC: parseNum(params.values.temperatureCInput),
		heartRateBpm: parseNum(params.values.heartRateBpmInput),
		respiratoryRateBpm: parseNum(params.values.respiratoryRateBpmInput),
		mucousMembrane,
		crtSeconds: parseNum(params.values.crtSecondsInput),
		dehydrationPercent: parseNum(params.values.dehydrationPercentInput),
		bcsScore: parseNum(params.values.bcsScoreInput),
		painScore: parseNum(params.values.painScoreInput),
		notes: params.values.notes.trim() || null,
		recordedByStaffId: params.recordedByStaffId,
	};
}

export const vitalSignFormSchema = z
	.object({
		temperatureCInput: z.string(),
		heartRateBpmInput: z.string(),
		respiratoryRateBpmInput: z.string(),
		mucousMembrane: z.string(),
		crtSecondsInput: z.string(),
		dehydrationPercentInput: z.string(),
		bcsScoreInput: z.string(),
		painScoreInput: z.string(),
		notes: z
			.string()
			.max(
				ENCOUNTER_VITAL_NOTES_MAX_LENGTH,
				"หมายเหตุสัญญาณชีพต้องไม่เกิน 1,000 ตัวอักษร",
			),
	})
	.superRefine((values, ctx) => {
		const initialIssueCount = ctx.issues.length;
		const temperatureC = parseOptionalNumberInput(
			values.temperatureCInput,
			"temperatureCInput",
			"อุณหภูมิร่างกาย",
			ctx,
		);
		const heartRateBpm = parseOptionalNumberInput(
			values.heartRateBpmInput,
			"heartRateBpmInput",
			"อัตราการเต้นหัวใจ",
			ctx,
		);
		const respiratoryRateBpm = parseOptionalNumberInput(
			values.respiratoryRateBpmInput,
			"respiratoryRateBpmInput",
			"อัตราการหายใจ",
			ctx,
		);
		const crtSeconds = parseOptionalNumberInput(
			values.crtSecondsInput,
			"crtSecondsInput",
			"ระยะเวลาเลือดไหลกลับ (CRT)",
			ctx,
		);
		const dehydrationPercent = parseOptionalNumberInput(
			values.dehydrationPercentInput,
			"dehydrationPercentInput",
			"ระดับภาวะขาดน้ำ",
			ctx,
		);
		const bcsScore = parseOptionalNumberInput(
			values.bcsScoreInput,
			"bcsScoreInput",
			"คะแนน BCS",
			ctx,
		);
		const painScore = parseOptionalNumberInput(
			values.painScoreInput,
			"painScoreInput",
			"คะแนนความเจ็บปวด",
			ctx,
		);

		if (ctx.issues.length > initialIssueCount) {
			return;
		}

		const rawMucous = values.mucousMembrane.trim();
		const mucousMembrane =
			rawMucous.length > 0 && rawMucous !== MUCOUS_MEMBRANE_UNSET_VALUE
				? (rawMucous as EncounterMucousMembraneDto)
				: null;

		const validated = recordVitalSignInputSchema.safeParse({
			encounterId: 1,
			temperatureC,
			heartRateBpm,
			respiratoryRateBpm,
			mucousMembrane,
			crtSeconds,
			dehydrationPercent,
			bcsScore,
			painScore,
			notes: values.notes.trim() || null,
			recordedByStaffId: 1,
		});

		if (!validated.success) {
			for (const issue of validated.error.issues) {
				const rawKey = issue.path[0];
				const mappedPath =
					typeof rawKey === "string" &&
					rawKey in VITAL_SCHEMA_FIELD_TO_FORM_FIELD
						? [VITAL_SCHEMA_FIELD_TO_FORM_FIELD[rawKey]]
						: [];
				ctx.addIssue({
					code: "custom",
					path: mappedPath,
					message: issue.message,
				});
			}
		}
	});

export const clinicalNoteFormSchema = z.object({
	chiefComplaint: z
		.string()
		.trim()
		.max(
			ENCOUNTER_CHIEF_COMPLAINT_MAX_LENGTH,
			"อาการสำคัญต้องไม่เกิน 1,000 ตัวอักษร",
		),
	subjective: z
		.string()
		.trim()
		.max(
			ENCOUNTER_SOAP_TEXT_MAX_LENGTH,
			"อาการจากคำบอกเล่าเจ้าของต้องไม่เกิน 5,000 ตัวอักษร",
		),
	objective: z
		.string()
		.trim()
		.max(ENCOUNTER_SOAP_TEXT_MAX_LENGTH, "ผลตรวจร่างกายต้องไม่เกิน 5,000 ตัวอักษร"),
	assessment: z
		.string()
		.trim()
		.max(
			ENCOUNTER_SOAP_TEXT_MAX_LENGTH,
			"การประเมินทางคลินิกต้องไม่เกิน 5,000 ตัวอักษร",
		),
	plan: z
		.string()
		.trim()
		.max(ENCOUNTER_SOAP_TEXT_MAX_LENGTH, "แผนการรักษาต้องไม่เกิน 5,000 ตัวอักษร"),
	dischargeInstructions: z
		.string()
		.trim()
		.max(
			ENCOUNTER_DISCHARGE_INSTRUCTIONS_MAX_LENGTH,
			"คำแนะนำการดูแลเมื่อกลับบ้านต้องไม่เกิน 2,000 ตัวอักษร",
		),
});
export type ClinicalNoteFormValues = z.infer<typeof clinicalNoteFormSchema>;

export const INITIAL_CLINICAL_NOTE_FORM_VALUES: ClinicalNoteFormValues = {
	chiefComplaint: "",
	subjective: "",
	objective: "",
	assessment: "",
	plan: "",
	dischargeInstructions: "",
};

export const addDiagnosisFormSchema = z.object({
	diagnosisName: z
		.string()
		.trim()
		.min(1, "กรุณาระบุชื่อโรคหรือการวินิจฉัย")
		.max(
			ENCOUNTER_DIAGNOSIS_NAME_MAX_LENGTH,
			"ชื่อโรคหรือการวินิจฉัยต้องไม่เกิน 255 ตัวอักษร",
		),
	diagnosisType: encounterDiagnosisTypeSchema,
	isPrimary: z.boolean(),
	notes: z
		.string()
		.trim()
		.max(ENCOUNTER_DIAGNOSIS_NOTES_MAX_LENGTH, "หมายเหตุต้องไม่เกิน 1,000 ตัวอักษร"),
});
export type AddDiagnosisFormValues = z.infer<typeof addDiagnosisFormSchema>;

export const INITIAL_ADD_DIAGNOSIS_FORM_VALUES: AddDiagnosisFormValues = {
	diagnosisName: "",
	diagnosisType: "PRELIMINARY",
	isPrimary: false,
	notes: "",
};

export const ENCOUNTER_DIAGNOSIS_TYPE_META_MAP: Record<
	EncounterDiagnosisTypeDto,
	{
		readonly label: string;
		readonly tone: "info" | "warning" | "ghost";
	}
> = {
	CONFIRMED: {
		label: "วินิจฉัยยืนยัน",
		tone: "info",
	},
	PRELIMINARY: {
		label: "วินิจฉัยเบื้องต้น",
		tone: "warning",
	},
	DIFFERENTIAL: {
		label: "วินิจฉัยแยกโรค",
		tone: "ghost",
	},
	SYMPTOMATIC: {
		label: "รักษาตามอาการ",
		tone: "ghost",
	},
};

export const ENCOUNTER_DIAGNOSIS_TYPE_OPTIONS: readonly AppFormSelectOption[] =
	[
		{
			value: "PRELIMINARY",
			label: ENCOUNTER_DIAGNOSIS_TYPE_META_MAP.PRELIMINARY.label,
		},
		{
			value: "CONFIRMED",
			label: ENCOUNTER_DIAGNOSIS_TYPE_META_MAP.CONFIRMED.label,
		},
		{
			value: "DIFFERENTIAL",
			label: ENCOUNTER_DIAGNOSIS_TYPE_META_MAP.DIFFERENTIAL.label,
		},
		{
			value: "SYMPTOMATIC",
			label: ENCOUNTER_DIAGNOSIS_TYPE_META_MAP.SYMPTOMATIC.label,
		},
	];

export interface CommonVeterinaryDiagnosisOption {
	readonly key: string;
	readonly label: string;
	readonly category: string;
}

export const COMMON_VETERINARY_DIAGNOSES: readonly CommonVeterinaryDiagnosisOption[] =
	[
		{
			key: "gastroenteritis",
			label: "กระเพาะอาหารและลำไส้อักเสบ",
			category: "ทางเดินอาหาร",
		},
		{
			key: "acute-dehydration-gi",
			label: "ภาวะขาดน้ำจากการอาเจียนและท้องเสีย",
			category: "ทางเดินอาหาร",
		},
		{
			key: "pancreatitis",
			label: "ตับอ่อนอักเสบ",
			category: "ทางเดินอาหาร",
		},
		{
			key: "upper-respiratory-infection",
			label: "ติดเชื้อทางเดินหายใจส่วนบน",
			category: "ทางเดินหายใจ",
		},
		{
			key: "bacterial-dermatitis",
			label: "ผิวหนังอักเสบจากการติดเชื้อแบคทีเรีย",
			category: "ผิวหนังและหู",
		},
		{
			key: "allergic-dermatitis",
			label: "ผิวหนังอักเสบจากภูมิแพ้",
			category: "ผิวหนังและหู",
		},
		{
			key: "otitis-externa",
			label: "ช่องหูชั้นนอกอักเสบ",
			category: "ผิวหนังและหู",
		},
		{
			key: "cystitis",
			label: "กระเพาะปัสสาวะอักเสบ",
			category: "ทางเดินปัสสาวะและไต",
		},
		{
			key: "chronic-kidney-disease",
			label: "ไตวายเรื้อรัง",
			category: "ทางเดินปัสสาวะและไต",
		},
		{
			key: "blood-parasite",
			label: "พยาธิเม็ดเลือด",
			category: "โรคติดเชื้อและปรสิตเลือด",
		},
		{
			key: "viral-enteritis",
			label: "ลำไส้อักเสบจากเชื้อไวรัส",
			category: "โรคติดเชื้อและปรสิตเลือด",
		},
		{
			key: "osteoarthritis",
			label: "ภาวะข้อเสื่อม",
			category: "กล้ามเนื้อและกระดูก",
		},
		{
			key: "open-wound",
			label: "บาดแผลเปิด / แผลฉีกขาด",
			category: "ศัลยกรรมและบาดแผล",
		},
		{
			key: "periodontal-disease",
			label: "โรคปริทันต์และคราบหินปูน",
			category: "ทันตกรรม",
		},
		{
			key: "healthy-checkup",
			label: "สุขภาพแข็งแรงปกติ",
			category: "ตรวจสุขภาพและป้องกันโรค",
		},
		{
			key: "fit-for-vaccination",
			label: "สุขภาพพร้อมรับวัคซีน",
			category: "ตรวจสุขภาพและป้องกันโรค",
		},
	];

export interface ClinicalNotePreset {
	readonly id: string;
	readonly label: string;
	readonly subjective?: string;
	readonly objective?: string;
	readonly assessment?: string;
	readonly plan?: string;
	readonly dischargeInstructions?: string;
}

export const CLINICAL_NOTE_PRESETS_BY_TYPE: Record<
	EncounterTypeDto,
	readonly ClinicalNotePreset[]
> = {
	GENERAL_CONSULTATION: [
		{
			id: "general-gi-preset",
			label: "อาเจียน / ท้องเสีย",
			subjective: "เจ้าของแจ้งว่าซึม เบื่ออาหาร มีอาเจียนหรือถ่ายเหลว ยังพอจิบน้ำได้บ้าง",
			objective:
				"คลำช่องท้องตรวจความเกร็งและเสียงการเคลื่อนไหวของลำไส้ ประเมินระดับภาวะขาดน้ำและสีเยื่อเมือก",
			assessment: "ภาวะกระเพาะอาหารและลำไส้อักเสบเบื้องต้น",
			plan: "ให้ยาเคลือบกระเพาะ ยาลดอาการคลื่นไส้ ปรับอาหารย่อยง่ายและเฝ้าดูอาการต่อเนื่อง",
			dischargeInstructions:
				"งดอาหารมื้อหนักชั่วคราว แบ่งป้อนอาหารย่อยง่ายทีละน้อย และสังเกตอาการอาเจียนหรือซึมผิดปกติ",
		},
		{
			id: "general-skin-ear-preset",
			label: "คันผิวหนัง / ช่องหูอักเสบ",
			subjective: "เจ้าของสังเกตเห็นอาการเกา สะบัดหัว หรือเลียผิวหนังบ่อยกว่าปกติ",
			objective: "ตรวจผิวหนัง ขน และส่องตรวจช่องหูสองข้าง พบผิวหนังแดงอักเสบหรือมีขี้หูสะสม",
			assessment: "ผิวหนังอักเสบหรือช่องหูอักเสบเบื้องต้น",
			plan: "ทำความสะอาดช่องหู/ผิวหนังเฉพาะจุด พิจารณาตรวจสเมียร์หาเชื้อและจ่ายยาเฉพาะที่",
			dischargeInstructions:
				"สวมปลอกคอกันเลียสม่ำเสมอ ทาหรือหยอดยาตามเวลาที่กำหนด และงดอาบน้ำจนกว่าแผลจะแห้งดี",
		},
	],
	HEALTH_CHECK: [
		{
			id: "health-normal-preset",
			label: "ตรวจสุขภาพประจำปีปกติ",
			subjective: "เจ้าของพามาตรวจสุขภาพประจำปี สัตว์ร่าเริง กินอาหารและขับถ่ายปกติ",
			objective:
				"ตรวจร่างกายทั่วไปครบทุกระบบ เสียงหัวใจและปอดปกติ ต่อมน้ำเหลืองไม่โต ช่องปากและฟันอยู่ในเกณฑ์ดี",
			assessment: "สุขภาพโดยรวมแข็งแรงปกติ",
			plan: "บันทึกข้อมูลพื้นฐานและทบทวนกำหนดนัดตรวจสุขภาพรอบถัดไป",
			dischargeInstructions:
				"ดูแลโภชนาการและควบคุมน้ำหนักให้เหมาะสมตามวัย พร้อมสังเกตพฤติกรรมประจำวันอย่างต่อเนื่อง",
		},
	],
	VACCINATION: [
		{
			id: "vaccine-fit-preset",
			label: "พร้อมรับวัคซีน",
			subjective:
				"สัตว์ร่าเริง กินอาหารได้ปกติ ไม่มีไข้ อาเจียน หรือท้องเสียในช่วง 7 วันที่ผ่านมา",
			objective: "อุณหภูมิร่างกาย เยื่อเมือก ต่อมน้ำเหลือง และเสียงหัวใจปอดปกติ พร้อมรับวัคซีน",
			assessment: "สุขภาพสมบูรณ์แข็งแรง เหมาะสมต่อการฉีดวัคซีนในวันนี้",
			plan: "ดำเนินการฉีดวัคซีนตามแผนและสังเกตอาการหลังฉีดอย่างน้อย 15–30 นาที",
			dischargeInstructions:
				"งดอาบน้ำ 7 วัน ให้พักผ่อนและหลีกเลี่ยงกิจกรรมหนัก 1–2 วัน หากหน้าบวม ลมพิษ หรือซึมผิดปกติให้พากลับมาทันที",
		},
	],
	FOLLOW_UP: [
		{
			id: "followup-improving-preset",
			label: "อาการดีขึ้นต่อเนื่อง",
			subjective: "เจ้าของแจ้งว่าอาการดีขึ้น กินอาหารและดื่มน้ำได้มากขึ้น ตอบสนองต่อยาดี",
			objective: "สัญญาณชีพอยู่ในเกณฑ์ปกติ รอยโรคหรือบริเวณที่ติดตามอาการทุเลาลงชัดเจน",
			assessment: "ตอบสนองต่อแผนการรักษาได้ดี",
			plan: "รับประทานยาต่อเนื่องให้ครบกำหนด หรือปรับลดยาตามดุลยพินิจของสัตวแพทย์",
			dischargeInstructions:
				"ให้ยาต่อเนื่องตามฉลากจนครบ และกลับมาตรวจติดตามซ้ำหากอาการยังไม่หายสนิท",
		},
	],
	EMERGENCY: [
		{
			id: "emergency-stabilize-preset",
			label: "ประเมินฉุกเฉินและกู้ชีพเบื้องต้น",
			subjective:
				"นำส่งคลินิกด้วยอาการเฉียบพลันหรือภาวะวิกฤต อยู่ระหว่างซักประวัติเพิ่มเติมจากเจ้าของ",
			objective:
				"ประเมินทางเดินหายใจ การหายใจ การไหลเวียนโลหิต และระดับความรู้สึกตัวอย่างเร่งด่วน",
			assessment: "ภาวะฉุกเฉินที่ต้องเฝ้าระวังสัญญาณชีพอย่างใกล้ชิด",
			plan: "ให้ออกซิเจน เปิดเส้นเลือดให้สารน้ำประคองชีพ และตรวจเลือดเร่งด่วน",
			dischargeInstructions:
				"เฝ้าระวังอาการเปลี่ยนแปลงใกล้ชิดและติดต่อคลินิกทันทีหากหายใจลำบากหรือซึมลง",
		},
	],
	PRE_SURGERY_EVAL: [
		{
			id: "presurgery-clearance-preset",
			label: "ตรวจความพร้อมก่อนผ่าตัด",
			subjective:
				"พามาประเมินความพร้อมของร่างกายก่อนวางยาสลบ และสอบถามประวัติการงดน้ำงดอาหาร",
			objective: "ตรวจเสียงหัวใจ ปอด สีเยื่อเมือก และความพร้อมทางกายภาพก่อนทำหัตถการ",
			assessment: "อยู่ระหว่างสรุปความเสี่ยงทางวิสัญญีจากผลตรวจร่างกายและผลเลือด",
			plan: "ส่งตรวจเลือดก่อนวางยาสลบ ตรวจยืนยันความปลอดภัย และเตรียมใบยินยอมผ่าตัด",
			dischargeInstructions:
				"ปฏิบัติตามคำแนะนำการงดอาหารและน้ำก่อนวันผ่าตัดอย่างเคร่งครัด",
		},
	],
	SURGERY_PROCEDURE: [
		{
			id: "surgery-postop-preset",
			label: "หลังผ่าตัด / ทำแผล",
			subjective: "เข้ารับหัตถการหรือทำผ่าตัดตามนัด ฟื้นตัวจากการวางยาสลบได้ดี",
			objective: "แผลผ่าตัดปิดสนิท ไม่บวมแดงหรือมีเลือดซึม สัญญาณชีพคงที่",
			assessment: "หลังผ่าตัดอาการคงที่ ฟื้นตัวตามแผน",
			plan: "ให้ยาลดปวดและยาปฏิชีวนะหลังผ่าตัด บันทึกในแท็บผ่าตัดและนัดตัดไหม",
			dischargeInstructions:
				"ใส่ปลอกคอกันเลียตลอดเวลา ห้ามแผลโดนน้ำ 7–10 วัน และมาล้างแผลหรือตัดไหมตามนัด",
		},
	],
	DENTAL: [
		{
			id: "dental-exam-preset",
			label: "ตรวจช่องปากและเหงือก",
			subjective: "เจ้าของสังเกตมีกลิ่นปาก คราบหินปูน หรือเคี้ยวอาหารลำบาก",
			objective: "ตรวจฟันและเหงือก พบคราบหินปูนและเหงือกอักเสบตามซอกฟัน",
			assessment: "ภาวะคราบหินปูนและเหงือกอักเสบ",
			plan: "วางแผนขูดหินปูน ขัดฟัน หรือถอนฟันซี่ที่มีปัญหา พร้อมประเมินเลือดก่อนวางยา",
			dischargeInstructions:
				"ป้อนอาหารนิ่มในช่วง 3–5 วันแรกหลังทำฟัน และดูแลสุขอนามัยช่องปากตามคำแนะนำ",
		},
	],
	OTHER: [
		{
			id: "other-general-preset",
			label: "บันทึกบริการคลินิกทั่วไป",
			subjective: "เข้ารับบริการเฉพาะทางตามความประสงค์ของเจ้าของ",
			objective: "ประเมินสภาพร่างกายทั่วไปและความพร้อมก่อนให้บริการเรียบร้อย",
			assessment: "สภาพร่างกายพร้อมรับบริการ",
			plan: "ดำเนินการตามรายการบริการที่นัดหมายและบันทึกผลดูแล",
			dischargeInstructions:
				"สังเกตอาการทั่วไปหลังรับบริการ หากมีอาการผิดปกติให้ติดต่อคลินิก",
		},
	],
};
