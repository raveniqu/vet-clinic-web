import { z } from "zod";
import type { AppFormSelectOption } from "#/client/shared/components/app-form";
import type {
	PetAdministrationRouteDto,
	PetAllergySeverityDto,
	PetAllergyTypeDto,
	PetAllergyVerificationStatusDto,
	PetChronicConditionSeverityDto,
	PetChronicConditionStatusDto,
	PetClinicalDataSourceDto,
	PetMedicalAlertCategoryDto,
	PetMedicalAlertSeverityDto,
	PetPreventiveCategoryDto,
	PetVaccinationSourceDto,
	PetVaccineCategoryDto,
} from "#/shared/schemas/pets/pet-enums.schema";
import {
	petAdministrationRouteSchema,
	petAllergySeveritySchema,
	petAllergyTypeSchema,
	petAllergyVerificationStatusSchema,
	petChronicConditionSeveritySchema,
	petChronicConditionStatusSchema,
	petClinicalDataSourceSchema,
	petMedicalAlertCategorySchema,
	petMedicalAlertSeveritySchema,
	petPreventiveCategorySchema,
	petVaccinationSourceSchema,
	petVaccineCategorySchema,
} from "#/shared/schemas/pets/pet-enums.schema";

export const ALLERGY_TYPE_OPTIONS: readonly (AppFormSelectOption & {
	value: PetAllergyTypeDto;
})[] = [
	{ value: "MEDICATION", label: "แพ้ยา" },
	{ value: "VACCINE", label: "แพ้วัคซีน" },
	{ value: "FOOD", label: "แพ้อาหาร" },
	{ value: "CHEMICAL", label: "แพ้สารเคมี" },
	{ value: "ENVIRONMENTAL", label: "แพ้สิ่งแวดล้อม" },
	{ value: "OTHER", label: "สารก่อภูมิแพ้อื่นๆ" },
];

export const ALLERGY_SEVERITY_OPTIONS: readonly (AppFormSelectOption & {
	value: PetAllergySeverityDto;
})[] = [
	{ value: "MILD", label: "เล็กน้อย" },
	{ value: "MODERATE", label: "ปานกลาง" },
	{ value: "SEVERE", label: "รุนแรง" },
	{ value: "LIFE_THREATENING", label: "อันตรายถึงชีวิต" },
	{ value: "UNKNOWN", label: "ยังไม่ทราบระดับแน่ชัด" },
];

export const ADVERSE_REACTION_SEVERITY_OPTIONS: readonly {
	readonly value: Extract<
		PetAllergySeverityDto,
		"MILD" | "MODERATE" | "SEVERE"
	>;
	readonly label: string;
}[] = [
	{ value: "MILD", label: "เล็กน้อย" },
	{ value: "MODERATE", label: "ปานกลาง" },
	{ value: "SEVERE", label: "รุนแรง" },
];

export const CLINICAL_DATA_SOURCE_OPTIONS: readonly (AppFormSelectOption & {
	value: PetClinicalDataSourceDto;
})[] = [
	{ value: "CLINICIAN_OBSERVED", label: "สัตวแพทย์ตรวจพบ" },
	{ value: "TEST_CONFIRMED", label: "ยืนยันจากผลตรวจ" },
	{ value: "EXTERNAL_RECORD", label: "เอกสารจากคลินิกอื่น" },
	{ value: "OWNER_REPORTED", label: "คำบอกเล่าเจ้าของ" },
];

export const VET_ASSISTANT_DATA_SOURCE_OPTIONS: readonly (AppFormSelectOption & {
	value: Extract<
		PetClinicalDataSourceDto,
		"OWNER_REPORTED" | "EXTERNAL_RECORD"
	>;
})[] = [
	{ value: "OWNER_REPORTED", label: "คำบอกเล่าเจ้าของ" },
	{ value: "EXTERNAL_RECORD", label: "เอกสารจากคลินิกอื่น" },
];

export const ALLERGY_VERIFICATION_CREATE_OPTIONS: readonly {
	readonly value: Extract<
		PetAllergyVerificationStatusDto,
		"CONFIRMED" | "SUSPECTED"
	>;
	readonly label: string;
}[] = [
	{ value: "CONFIRMED", label: "ยืนยันแล้ว" },
	{ value: "SUSPECTED", label: "สงสัย / รอยืนยัน" },
];

export const CONDITION_SEVERITY_OPTIONS: readonly (AppFormSelectOption & {
	value: PetChronicConditionSeverityDto;
})[] = [
	{ value: "MILD", label: "เล็กน้อย" },
	{ value: "MODERATE", label: "ปานกลาง" },
	{ value: "SEVERE", label: "รุนแรง" },
	{ value: "UNKNOWN", label: "ยังไม่ทราบระดับ" },
];

export const CONDITION_CREATE_STATUS_OPTIONS: readonly (AppFormSelectOption & {
	value: Extract<
		PetChronicConditionStatusDto,
		"ACTIVE" | "SUSPECTED" | "CONTROLLED" | "IN_REMISSION"
	>;
})[] = [
	{ value: "ACTIVE", label: "กำลังรักษาต่อเนื่อง" },
	{ value: "SUSPECTED", label: "สงสัย / รอยืนยัน" },
	{ value: "CONTROLLED", label: "ควบคุมอาการได้" },
	{ value: "IN_REMISSION", label: "อาการสงบ" },
];

export const MEDICAL_ALERT_CATEGORY_OPTIONS: readonly (AppFormSelectOption & {
	value: PetMedicalAlertCategoryDto;
})[] = [
	{ value: "MEDICATION_PRECAUTION", label: "ข้อควรระวังการใช้ยา" },
	{ value: "ANESTHESIA_RISK", label: "ความเสี่ยงวางยาสลบ" },
	{ value: "INFECTIOUS_RISK", label: "ความเสี่ยงโรคติดต่อ" },
	{ value: "HIGH_RISK_PATIENT", label: "ผู้ป่วยความเสี่ยงสูง" },
];

export const MEDICAL_ALERT_SEVERITY_OPTIONS: readonly {
	readonly value: PetMedicalAlertSeverityDto;
	readonly label: string;
}[] = [
	{ value: "CRITICAL", label: "วิกฤต" },
	{ value: "HIGH", label: "ความเสี่ยงสูง" },
	{ value: "WARNING", label: "ควรเฝ้าระวัง" },
	{ value: "INFO", label: "ข้อมูลเพิ่มเติม" },
];

export const PREVENTIVE_CATEGORY_OPTIONS: readonly {
	readonly value: PetPreventiveCategoryDto;
	readonly label: string;
}[] = [
	{ value: "VACCINE", label: "วัคซีน" },
	{ value: "DEWORMING", label: "ถ่ายพยาธิ" },
	{ value: "PARASITE_CONTROL", label: "เห็บหมัด/หนอนหัวใจ" },
];

export const VACCINATION_SOURCE_OPTIONS: readonly {
	readonly value: PetVaccinationSourceDto;
	readonly label: string;
}[] = [
	{ value: "IN_CLINIC", label: "ฉีดในคลินิก" },
	{ value: "EXTERNAL_CLINIC", label: "สมุดคลินิกอื่น" },
	{ value: "OWNER_REPORTED", label: "เจ้าของแจ้ง" },
];

export const VACCINE_CATEGORY_OPTIONS: readonly {
	readonly value: PetVaccineCategoryDto;
	readonly label: string;
}[] = [
	{ value: "CORE", label: "วัคซีนหลัก (จำเป็น)" },
	{ value: "NON_CORE", label: "วัคซีนทางเลือก" },
];

export const ADMINISTRATION_ROUTE_OPTIONS: readonly (AppFormSelectOption & {
	value: PetAdministrationRouteDto;
})[] = [
	{ value: "SUBCUTANEOUS", label: "ฉีดใต้ผิวหนัง" },
	{ value: "INTRAMUSCULAR", label: "ฉีดเข้ากล้ามเนื้อ" },
	{ value: "ORAL", label: "รับประทาน" },
	{ value: "TOPICAL", label: "หยอดผิวหนัง" },
	{ value: "INTRANASAL", label: "หยอดจมูก" },
];

export const SKIP_PLAN_REASON_PRESETS: readonly string[] = [
	"สัตว์เลี้ยงมีไข้หรืออ่อนเพลียในวันนี้",
	"เจ้าของขอเลื่อนกำหนดฉีดไปครั้งหน้า",
	"ได้รับวัคซีนจากคลินิกภายนอกแล้ว",
	"อยู่ระหว่างให้ยาหรือรอดูอาการหลังเจ็บป่วย",
];

export const DEACTIVATE_ALERT_REASON_PRESETS: readonly string[] = [
	"ภาวะเสี่ยงหมดไปหรือรักษาหายแล้ว",
	"ประเมินซ้ำโดยสัตวแพทย์แล้วไม่พบข้อห้าม",
	"บันทึกซ้ำซ้อนและรวมเข้าข้อควรระวังหลักแล้ว",
];

export const ALLERGY_COMMON_NAME_PRESETS: readonly string[] = [
	"Amoxicillin",
	"Penicillin",
	"Meloxicam",
	"วัคซีนรวม",
	"เนื้อไก่",
	"อาหารทะเล",
];

export const ALLERGY_COMMON_REACTION_PRESETS: readonly string[] = [
	"ลมพิษและผื่นแดง",
	"หน้าบวม / ตาบวมเฉียบพลัน",
	"อาเจียนหลังได้รับยา",
	"หายใจลำบาก / หอบเหนื่อย",
];

export const CHRONIC_CONDITION_NAME_PRESETS: readonly string[] = [
	"โรคไตเรื้อรัง",
	"โรคลิ้นหัวใจรั่ว / โรคหัวใจ",
	"โรคเบาหวาน",
	"ภูมิแพ้ผิวหนังเรื้อรัง",
	"ข้อเสื่อมเรื้อรัง",
];

export const MEDICAL_ALERT_TITLE_PRESETS: readonly string[] = [
	"ดุ / กัด ต้องใส่ตะกร้อครอบปาก",
	"หลีกเลี่ยงยาต้านอักเสบกลุ่ม NSAIDs",
	"มีความเสี่ยงขณะวางยาสลบ",
	"สงสัยโรคติดต่อ — แยกห้องตรวจ",
];

export const DOSE_VOLUME_PRESETS: readonly string[] = [
	"0.5 mL",
	"1.0 mL",
	"1 เม็ด",
	"1 หลอด",
];

export const INJECTION_SITE_PRESETS: readonly string[] = [
	"หลังคอ",
	"ไหล่ขวา",
	"ไหล่ซ้าย",
	"สะโพกขวา",
	"กล้ามเนื้อต้นขาหลัง",
];

export const ALLERGY_SEVERITY_HINT_MAP: Readonly<
	Record<PetAllergySeverityDto, string>
> = {
	MILD: "อาการเล็กน้อย ไม่รบกวนระบบทางเดินหายใจหรือระบบไหลเวียนโลหิต",
	MODERATE: "อาการชัดเจนและควรหลีกเลี่ยงการใช้ซ้ำ พร้อมเตรียมยาแก้แพ้สำรอง",
	SEVERE: "ปฏิกิริยารุนแรง ห้ามใช้ซ้ำโดยเด็ดขาด และต้องเฝ้าระวังใกล้ชิด",
	LIFE_THREATENING: "เสี่ยงช็อกรุนแรงถึงชีวิต แจ้งเตือนวิกฤตทุกเคสและห้ามใช้ยากลุ่มนี้ทุกกรณี",
	UNKNOWN: "ยังไม่ทราบความรุนแรงแน่ชัด ใช้ข้อมูลเฝ้าระวังระหว่างซักประวัติเพิ่มเติม",
};

export const CONDITION_SEVERITY_HINT_MAP: Readonly<
	Record<PetChronicConditionSeverityDto, string>
> = {
	MILD: "อาการระดับน้อย ไม่กระทบการให้ยาและการรักษาทั่วไปมากนัก",
	MODERATE: "ต้องปรับขนาดยาหรือเฝ้าระวังผลข้างเคียงต่ออวัยวะเป้าหมายอย่างเหมาะสม",
	SEVERE: "ภาวะรุนแรง มีข้อจำกัดสูงต่อการวางยาสลบ สารน้ำ และกลุ่มยาหลายชนิด",
	UNKNOWN: "อยู่ระหว่างติดตามผลตรวจเพื่อประเมินระดับความรุนแรงของโรค",
};

export const MEDICAL_ALERT_SEVERITY_HINT_MAP: Readonly<
	Record<PetMedicalAlertSeverityDto, string>
> = {
	CRITICAL: "เตือนสีแดงระดับวิกฤต — ขึ้นหัวแถบความปลอดภัยทุกเคสและหน้าสั่งยา",
	HIGH: "เตือนระดับสูง — ต้องตรวจสอบข้อห้ามก่อนวางยาสลบหรือสั่งหัตถการ",
	WARNING: "เตือนเฝ้าระวัง — ช่วยให้ทีมแพทย์และผู้ช่วยเตรียมรับมือก่อนเข้าตรวจ",
	INFO: "ข้อมูลประกอบการดูแล — บันทึกเพิ่มเติมเพื่อความต่อเนื่องของการสื่อสารในทีม",
};

export const VACCINATION_SOURCE_DESCRIPTION_MAP: Readonly<
	Record<PetVaccinationSourceDto, string>
> = {
	IN_CLINIC: "เบิกตัดสต็อก เชื่อมค่าบริการและระบุสัตวแพทย์ผู้ฉีดในเคสนี้",
	EXTERNAL_CLINIC: "ลงประวัติจากสมุดวัคซีนหรือเอกสารของสถานพยาบาลสัตว์อื่น",
	OWNER_REPORTED: "บันทึกคำบอกเล่าเจ้าของโดยติดป้ายรอตรวจสอบยืนยัน",
};

export const VACCINE_CATEGORY_DESCRIPTION_MAP: Readonly<
	Record<PetVaccineCategoryDto, string>
> = {
	CORE: "วัคซีนพื้นฐานสำคัญตามช่วงวัยและการป้องกันโรคหลัก",
	NON_CORE: "วัคซีนทางเลือกเสริมตามความเสี่ยงและสภาพแวดล้อม",
};

export const VACCINATION_ENTRY_MODE_DESCRIPTION_MAP: Readonly<
	Record<"inventory" | "manual", string>
> = {
	inventory: "ค้นหาวัคซีนจากคลัง เลือกล็อตหมดอายุก่อน-หลัง (FEFO) อัตโนมัติ",
	manual: "ระบุเลขล็อตและวันหมดอายุเองกรณีวัคซีนยังไม่เข้าทะเบียนคลัง",
};

export const ALLERGY_VERIFICATION_DESCRIPTION_MAP: Readonly<
	Record<
		Extract<PetAllergyVerificationStatusDto, "CONFIRMED" | "SUSPECTED">,
		string
	>
> = {
	CONFIRMED: "ยืนยันประวัติแพ้แล้ว — แจ้งเตือนทันทีเมื่อสั่งจ่ายยาที่เกี่ยวข้อง",
	SUSPECTED: "อยู่ระหว่างรอตรวจสอบ — แสดงข้อสงสัยเพื่อเฝ้าระวังในเคสนี้",
};

export const allergyRecordFormSchema = z.object({
	allergyType: petAllergyTypeSchema,
	allergenName: z.string().trim().min(1, "กรุณาระบุชื่อสารก่อภูมิแพ้หรือยา").max(200),
	productId: z.string().trim(),
	relatedProductName: z.string().trim().max(200),
	reactionDescription: z
		.string()
		.trim()
		.min(1, "กรุณาระบุลักษณะอาการแพ้ที่พบ")
		.max(1000),
	severity: petAllergySeveritySchema,
	dataSource: petClinicalDataSourceSchema,
	verificationStatus: petAllergyVerificationStatusSchema.extract([
		"CONFIRMED",
		"SUSPECTED",
	]),
	identifiedDate: z.string().trim(),
	notes: z.string().trim().max(1000),
});
export type AllergyRecordFormValues = z.infer<typeof allergyRecordFormSchema>;

export const chronicConditionFormSchema = z.object({
	conditionName: z
		.string()
		.trim()
		.min(1, "กรุณาระบุชื่อโรคประจำตัวหรือภาวะเรื้อรัง")
		.max(200),
	severity: petChronicConditionSeveritySchema,
	conditionStatus: petChronicConditionStatusSchema.extract([
		"ACTIVE",
		"SUSPECTED",
		"CONTROLLED",
		"IN_REMISSION",
	]),
	dataSource: petClinicalDataSourceSchema,
	diagnosedDate: z.string().trim(),
	diagnosedByStaffId: z.string().trim(),
	diagnosedByName: z.string().trim().max(200),
	externalClinicName: z.string().trim().max(200),
	managementNotes: z
		.string()
		.trim()
		.min(1, "กรุณาระบุแนวทางการดูแลหรือข้อควรระวัง")
		.max(1500),
});
export type ChronicConditionFormValues = z.infer<
	typeof chronicConditionFormSchema
>;

export const medicalAlertFormSchema = z.object({
	category: petMedicalAlertCategorySchema,
	title: z.string().trim().min(1, "กรุณาระบุหัวข้อข้อควรระวัง").max(200),
	description: z.string().trim().min(1, "กรุณาระบุรายละเอียดข้อควรระวัง").max(1500),
	severity: petMedicalAlertSeveritySchema,
	effectiveFrom: z.iso.date("กรุณาระบุวันที่เริ่มมีผลให้ถูกต้อง"),
});
export type MedicalAlertFormValues = z.infer<typeof medicalAlertFormSchema>;

export const VACCINATION_ENTRY_MODE_OPTIONS: readonly {
	readonly value: "inventory" | "manual";
	readonly label: string;
}[] = [
	{ value: "inventory", label: "เบิกจากคลังยาและวัคซีน" },
	{ value: "manual", label: "กรอกข้อมูลเองกรณีไม่มีในรายการ" },
];

export const vaccinePlanFormSchema = z
	.object({
		category: petPreventiveCategorySchema,
		productId: z.string().trim(),
		itemName: z
			.string()
			.trim()
			.min(1, "กรุณาระบุชื่อวัคซีนหรือรายการป้องกันโรค")
			.max(200),
		doseSequence: z.string().trim().max(100),
		targetDiseases: z
			.string()
			.trim()
			.min(1, "กรุณาระบุกลุ่มโรคเป้าหมายที่ป้องกัน")
			.max(255),
		plannedDueDate: z.iso.date("กรุณาระบุวันครบกำหนดให้ถูกต้อง"),
		earliestValidDate: z.string().trim(),
		latestValidDate: z.string().trim(),
	})
	.superRefine((value, ctx) => {
		if (
			value.earliestValidDate &&
			value.earliestValidDate > value.plannedDueDate
		) {
			ctx.addIssue({
				code: "custom",
				message: "วันที่เริ่มฉีดได้เร็วสุดต้องไม่เกินวันครบกำหนด",
				path: ["earliestValidDate"],
			});
		}
		if (value.latestValidDate && value.latestValidDate < value.plannedDueDate) {
			ctx.addIssue({
				code: "custom",
				message: "วันสุดท้ายที่ควรฉีดต้องไม่น้อยกว่าวันครบกำหนด",
				path: ["latestValidDate"],
			});
		}
	});
export type VaccinePlanFormValues = z.infer<typeof vaccinePlanFormSchema>;

export const vaccinationRecordFormSchema = z
	.object({
		category: petPreventiveCategorySchema,
		source: petVaccinationSourceSchema,
		entryMode: z.enum(["inventory", "manual"]),
		productId: z.string().trim(),
		lotId: z.string().trim(),
		qtyDispensed: z.string().trim(),
		itemName: z.string().trim().min(1, "กรุณาระบุชื่อวัคซีนหรือผลิตภัณฑ์").max(200),
		vaccineCategory: petVaccineCategorySchema.or(z.literal("")),
		targetDiseases: z
			.string()
			.trim()
			.min(1, "กรุณาระบุกลุ่มโรคเป้าหมายที่ป้องกัน")
			.max(255),
		administeredDate: z.iso.date("กรุณาระบุวันที่ให้วัคซีนให้ถูกต้อง"),
		serviceCatalogId: z.string().trim(),
		lotNumber: z.string().trim().max(80),
		expiryDate: z.string().trim(),
		manufacturer: z.string().trim().max(150),
		doseVolume: z.string().trim().max(60),
		route: petAdministrationRouteSchema.or(z.literal("")),
		injectionSite: z.string().trim().max(150),
		responsibleVeterinarianId: z.string().trim(),
		externalClinicName: z.string().trim().max(200),
		externalVetName: z.string().trim().max(200),
		nextDueDate: z.string().trim(),
		createNextPlan: z.boolean(),
		nextPlanDoseSequence: z.string().trim().max(100),
		notes: z.string().trim().max(1000),
	})
	.superRefine((value, ctx) => {
		if (value.expiryDate && value.expiryDate < value.administeredDate) {
			ctx.addIssue({
				code: "custom",
				message: "วันหมดอายุของผลิตภัณฑ์ต้องไม่น้อยกว่าวันที่ให้วัคซีน",
				path: ["expiryDate"],
			});
		}
		if (value.nextDueDate && value.nextDueDate <= value.administeredDate) {
			ctx.addIssue({
				code: "custom",
				message: "วันครบกำหนดเข็มถัดไปต้องอยู่หลังวันที่ฉีดครั้งนี้",
				path: ["nextDueDate"],
			});
		}
		if (value.createNextPlan && !value.nextDueDate) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาระบุวันครบกำหนดเข็มถัดไปเมื่อเปิดวางแผนอัตโนมัติ",
				path: ["nextDueDate"],
			});
		}
		if (value.source === "IN_CLINIC") {
			if (!value.serviceCatalogId) {
				ctx.addIssue({
					code: "custom",
					message: "กรุณาเลือกรายการบริการคลินิกสำหรับเชื่อมค่าใช้จ่าย",
					path: ["serviceCatalogId"],
				});
			}
			if (value.entryMode === "inventory") {
				if (!value.productId) {
					ctx.addIssue({
						code: "custom",
						message: "กรุณาเลือกสินค้าจากคลังยา หรือสลับเป็นกรอกข้อมูลเอง",
						path: ["productId"],
					});
				}
				if (!value.lotId) {
					ctx.addIssue({
						code: "custom",
						message: "กรุณาเลือกล็อตสินค้าที่ต้องการตัดสต็อก",
						path: ["lotId"],
					});
				}
				const parsedQty = Number(value.qtyDispensed);
				if (!Number.isFinite(parsedQty) || parsedQty <= 0) {
					ctx.addIssue({
						code: "custom",
						message: "กรุณาระบุจำนวนที่เบิกใช้มากกว่า 0",
						path: ["qtyDispensed"],
					});
				}
			} else {
				if (!value.lotNumber) {
					ctx.addIssue({
						code: "custom",
						message: "กรุณาระบุเลขล็อตของผลิตภัณฑ์",
						path: ["lotNumber"],
					});
				}
				if (!value.expiryDate) {
					ctx.addIssue({
						code: "custom",
						message: "กรุณาระบุวันหมดอายุของผลิตภัณฑ์",
						path: ["expiryDate"],
					});
				}
			}
			if (!value.responsibleVeterinarianId) {
				ctx.addIssue({
					code: "custom",
					message: "กรุณาระบุสัตวแพทย์ผู้รับผิดชอบ",
					path: ["responsibleVeterinarianId"],
				});
			}
			if (value.category === "VACCINE" && !value.vaccineCategory) {
				ctx.addIssue({
					code: "custom",
					message: "กรุณาเลือกประเภทวัคซีน",
					path: ["vaccineCategory"],
				});
			}
		}
		if (value.source === "EXTERNAL_CLINIC" && !value.externalClinicName) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาระบุชื่อคลินิกหรือโรงพยาบาลสัตว์ภายนอก",
				path: ["externalClinicName"],
			});
		}
	});
export type VaccinationRecordFormValues = z.infer<
	typeof vaccinationRecordFormSchema
>;

export const allergyStatusDialogFormSchema = z
	.object({
		nextStatus: petAllergyVerificationStatusSchema,
		reason: z.string().trim().max(500),
	})
	.superRefine((value, ctx) => {
		if (
			(value.nextStatus === "REFUTED" || value.nextStatus === "RESOLVED") &&
			value.reason.length === 0
		) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาระบุเหตุผลการปรับสถานะประวัติการแพ้",
				path: ["reason"],
			});
		}
	});
export type AllergyStatusDialogFormValues = z.infer<
	typeof allergyStatusDialogFormSchema
>;

export const CONDITION_DIALOG_STATUS_OPTIONS: readonly (AppFormSelectOption & {
	value: PetChronicConditionStatusDto;
})[] = [
	{ value: "ACTIVE", label: "กำลังรักษาต่อเนื่อง" },
	{ value: "CONTROLLED", label: "ควบคุมอาการได้" },
	{ value: "IN_REMISSION", label: "อาการสงบ" },
	{ value: "SUSPECTED", label: "สงสัย / รอยืนยัน" },
	{ value: "RESOLVED", label: "รักษาหาย / สิ้นสุดแล้ว" },
];

export const conditionStatusDialogFormSchema = z
	.object({
		conditionStatus: petChronicConditionStatusSchema,
		managementNotes: z
			.string()
			.trim()
			.min(1, "กรุณาระบุแนวทางการดูแลหรือข้อควรระวัง")
			.max(1500),
		resolvedReason: z.string().trim().max(500),
	})
	.superRefine((value, ctx) => {
		if (value.conditionStatus === "RESOLVED" && !value.resolvedReason) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาระบุเหตุผลเมื่อเปลี่ยนสถานะเป็นหายขาดแล้ว",
				path: ["resolvedReason"],
			});
		}
	});
export type ConditionStatusDialogFormValues = z.infer<
	typeof conditionStatusDialogFormSchema
>;

export const deactivateAlertDialogFormSchema = z.object({
	deactivationReason: z
		.string()
		.trim()
		.min(1, "กรุณาระบุเหตุผลการปิดใช้งานข้อควรระวัง")
		.max(500),
});
export type DeactivateAlertDialogFormValues = z.infer<
	typeof deactivateAlertDialogFormSchema
>;

export const skipVaccinePlanDialogFormSchema = z.object({
	reason: z.string().trim().min(1, "กรุณาระบุเหตุผลการข้ามรอบแผนวัคซีน").max(500),
});
export type SkipVaccinePlanDialogFormValues = z.infer<
	typeof skipVaccinePlanDialogFormSchema
>;

export const adverseReactionDialogFormSchema = z.object({
	severity: petAllergySeveritySchema.extract(["MILD", "MODERATE", "SEVERE"]),
	reactionSummary: z
		.string()
		.trim()
		.min(1, "กรุณาระบุลักษณะอาการไม่พึงประสงค์หลังฉีด")
		.max(1000),
	addToAllergyList: z.boolean(),
	notes: z.string().trim().max(1000),
});
export type AdverseReactionDialogFormValues = z.infer<
	typeof adverseReactionDialogFormSchema
>;

export function buildInitialAllergyRecordFormValues(params: {
	todayIso: string;
	canConfirmSafety: boolean;
	allergenName?: string;
	reactionDescription?: string;
}): AllergyRecordFormValues {
	return {
		allergyType: "MEDICATION",
		allergenName: params.allergenName ?? "",
		productId: "",
		relatedProductName: "",
		reactionDescription: params.reactionDescription ?? "",
		severity: "MODERATE",
		dataSource: params.canConfirmSafety
			? "CLINICIAN_OBSERVED"
			: "OWNER_REPORTED",
		verificationStatus: params.canConfirmSafety ? "CONFIRMED" : "SUSPECTED",
		identifiedDate: params.todayIso,
		notes: "",
	};
}

export function buildInitialChronicConditionFormValues(params: {
	todayIso: string;
	canConfirmSafety: boolean;
	defaultVetId?: string;
	conditionName?: string;
	managementNotes?: string;
}): ChronicConditionFormValues {
	return {
		conditionName: params.conditionName ?? "",
		severity: "MODERATE",
		conditionStatus: params.canConfirmSafety ? "ACTIVE" : "SUSPECTED",
		dataSource: params.canConfirmSafety
			? "CLINICIAN_OBSERVED"
			: "OWNER_REPORTED",
		diagnosedDate: params.todayIso,
		diagnosedByStaffId: params.canConfirmSafety
			? (params.defaultVetId ?? "")
			: "",
		diagnosedByName: "",
		externalClinicName: "",
		managementNotes: params.managementNotes ?? "",
	};
}

export function buildInitialMedicalAlertFormValues(
	todayIso: string,
): MedicalAlertFormValues {
	return {
		category: "MEDICATION_PRECAUTION",
		title: "",
		description: "",
		severity: "HIGH",
		effectiveFrom: todayIso,
	};
}

export function buildInitialVaccinePlanFormValues(
	defaultDueDate: string,
): VaccinePlanFormValues {
	return {
		category: "VACCINE",
		productId: "NONE",
		itemName: "",
		doseSequence: "",
		targetDiseases: "",
		plannedDueDate: defaultDueDate,
		earliestValidDate: "",
		latestValidDate: "",
	};
}

export function buildInitialVaccinationRecordFormValues(params?: {
	category?: PetPreventiveCategoryDto;
	entryMode?: "inventory" | "manual";
	productId?: string;
	lotId?: string;
	qtyDispensed?: string;
	itemName?: string;
	targetDiseases?: string;
	administeredDate?: string;
	serviceCatalogId?: string;
	lotNumber?: string;
	expiryDate?: string;
	manufacturer?: string;
	responsibleVeterinarianId?: string;
	nextDueDate?: string;
	createNextPlan?: boolean;
	nextPlanDoseSequence?: string;
}): VaccinationRecordFormValues {
	const category = params?.category ?? "VACCINE";
	return {
		category,
		source: "IN_CLINIC",
		entryMode: params?.entryMode ?? "inventory",
		productId: params?.productId ?? "",
		lotId: params?.lotId ?? "",
		qtyDispensed: params?.qtyDispensed ?? "1",
		itemName: params?.itemName ?? "",
		vaccineCategory: category === "VACCINE" ? "CORE" : "",
		targetDiseases: params?.targetDiseases ?? "",
		administeredDate: params?.administeredDate ?? "",
		serviceCatalogId: params?.serviceCatalogId ?? "",
		lotNumber: params?.lotNumber ?? "",
		expiryDate: params?.expiryDate ?? "",
		manufacturer: params?.manufacturer ?? "",
		doseVolume: category === "VACCINE" ? "1.0 mL" : "",
		route: category === "VACCINE" ? "SUBCUTANEOUS" : "ORAL",
		injectionSite: "",
		responsibleVeterinarianId: params?.responsibleVeterinarianId ?? "",
		externalClinicName: "",
		externalVetName: "",
		nextDueDate: params?.nextDueDate ?? "",
		createNextPlan: params?.createNextPlan ?? false,
		nextPlanDoseSequence: params?.nextPlanDoseSequence ?? "",
		notes: "",
	};
}
