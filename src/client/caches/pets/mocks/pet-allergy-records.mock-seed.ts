import type { z } from "zod";
import {
	OWNER_ACTOR_DISPLAY_NAME,
	SEED_OWNER_EMPLOYEE,
} from "#/client/caches/employees/mocks/employees.mock-seed";
import type {
	PetAllergyAssessmentStatusDto,
	PetClinicalRecordStatusDto,
	PetConditionAssessmentStatusDto,
} from "#/shared/schemas/pets/pet-enums.schema";
import type {
	PetAllergyDto,
	PetChronicConditionDto,
	petMedicalAlertSchema,
} from "#/shared/schemas/pets/pet-responses.schema";

export interface PetAllergyRecordsSeedScenario {
	readonly petStatus: PetClinicalRecordStatusDto;
	readonly allergyAssessmentStatus: PetAllergyAssessmentStatusDto;
	readonly conditionAssessmentStatus: PetConditionAssessmentStatusDto;
	readonly lastReviewedAt: string | null;
	readonly lastReviewedByName: string | null;
	readonly medicalAlerts: readonly z.input<typeof petMedicalAlertSchema>[];
	readonly allergies: readonly PetAllergyDto[];
	readonly chronicConditions: readonly PetChronicConditionDto[];
}
const MOCK_ALERTS_FULL: readonly z.input<typeof petMedicalAlertSchema>[] = [
	{
		alertId: 1,
		category: "MEDICATION_PRECAUTION",
		title: "ข้อควรระวังในการใช้ยากลุ่ม NSAIDs",
		description:
			"หลีกเลี่ยงการใช้ยาต้านอักเสบกลุ่ม NSAIDs ต่อเนื่อง เนื่องจากเคยมีประวัติกระเพาะอาหารอักเสบเรื้อรังและต้องเฝ้าระวังผลข้างเคียงต่อทางเดินอาหาร",
		severity: "HIGH",
		effectiveFrom: "2026-02-18",
		encounterCode: "ENC-202602-MW0019",
	},
];

const MOCK_ALLERGIES_FULL: readonly PetAllergyDto[] = [
	{
		allergyId: 201,
		allergyType: "MEDICATION",
		allergenName: "Amoxicillin / Clavulanic Acid",
		productId: 11,
		relatedProductName: "ยากลุ่ม Beta-lactam / Penicillin",
		reactionDescription:
			"เกิดผื่นลมพิษนูนแดงทั่วลำตัวและใบหน้าบวมภายใน 2 ชั่วโมงหลังได้รับยาปฏิชีวนะชนิดกิน ต้องฉีดยาแก้แพ้และเปลี่ยนกลุ่มยา",
		severity: "SEVERE",
		dataSource: "CLINICIAN_OBSERVED",
		verificationStatus: "CONFIRMED",
		identifiedDate: "2025-05-12",
		recordedByName: OWNER_ACTOR_DISPLAY_NAME,
		verifiedByName: OWNER_ACTOR_DISPLAY_NAME,
		verifiedAt: "2025-05-12",
		refutedOrResolvedReason: null,
		encounterCode: "ENC-202505-EP0014",
		notes: "หลีกเลี่ยงยากลุ่ม Penicillin ทุกชนิดและตรวจสอบชื่อสามัญก่อนสั่งจ่ายยาเสมอ",
	},
	{
		allergyId: 202,
		allergyType: "FOOD",
		allergenName: "โปรตีนจากเนื้อไก่ (Chicken Protein)",
		productId: null,
		relatedProductName: "อาหารเม็ดและขนมที่มีส่วนผสมของเนื้อไก่หรือผลพลอยได้จากไก่",
		reactionDescription:
			"เจ้าของสังเกตว่ามีอาการคันผิวหนัง เกาใบหู และช่องหูอักเสบซ้ำๆ ทุกครั้งหลังเปลี่ยนอาหารเป็นสูตรเนื้อไก่",
		severity: "MODERATE",
		dataSource: "OWNER_REPORTED",
		verificationStatus: "SUSPECTED",
		identifiedDate: "2026-11-02",
		recordedByName: OWNER_ACTOR_DISPLAY_NAME,
		verifiedByName: null,
		verifiedAt: null,
		refutedOrResolvedReason: null,
		encounterCode: null,
		notes:
			"อยู่ระหว่างทดสอบอาหารสูตรจำกัดโปรตีน (Elimination Diet) รอสัตวแพทย์ประเมินยืนยัน",
	},
	{
		allergyId: 203,
		allergyType: "VACCINE",
		allergenName: "Nobivac Rabies (วัคซีนป้องกันโรคพิษสุนัขบ้า)",
		productId: 1,
		relatedProductName: "Nobivac Rabies 1.0 mL (Lot NB-RB-2508A)",
		reactionDescription:
			"พบบวมแดงเล็กน้อยบริเวณจุดฉีดและซึมประมาณ 1 วันหลังรับวัคซีน อาการดีขึ้นหลังได้รับยาแก้แพ้ Chlorpheniramine",
		severity: "MILD",
		dataSource: "CLINICIAN_OBSERVED",
		verificationStatus: "CONFIRMED",
		identifiedDate: "2025-11-19",
		recordedByName: OWNER_ACTOR_DISPLAY_NAME,
		verifiedByName: OWNER_ACTOR_DISPLAY_NAME,
		verifiedAt: "2025-11-20",
		refutedOrResolvedReason: null,
		encounterCode: "ENC-202511-KU0042",
		notes:
			"สามารถรับวัคซีนกระตุ้นได้ตามปกติ แต่ควรนัดฉีดช่วงเช้าและเฝ้าระวังอาการที่คลินิกอย่างน้อย 30 นาที",
	},
	{
		allergyId: 204,
		allergyType: "MEDICATION",
		allergenName: "Cephalexin",
		productId: null,
		relatedProductName: "ยากลุ่ม First-generation Cephalosporin",
		reactionDescription: "เจ้าของเคยสงสัยว่าอาเจียนหลังกินยาจากคลินิกเดิม",
		severity: "MILD",
		dataSource: "OWNER_REPORTED",
		verificationStatus: "REFUTED",
		identifiedDate: "2024-06-10",
		recordedByName: OWNER_ACTOR_DISPLAY_NAME,
		verifiedByName: OWNER_ACTOR_DISPLAY_NAME,
		verifiedAt: "2025-08-05",
		refutedOrResolvedReason:
			"ทบทวนเวชระเบียนเดิมและทดลองให้พร้อมอาหารภายใต้การดูแลของสัตวแพทย์แล้วไม่พบอาการแพ้ สาเหตุเดิมเกิดจากการกินยาขณะท้องว่าง",
		encounterCode: "ENC-202508-GR0011",
		notes: null,
	},
];

const MOCK_CONDITIONS_FULL: readonly PetChronicConditionDto[] = [
	{
		conditionId: 301,
		conditionName: "ภาวะข้อสะโพกเสื่อมระยะเริ่มต้น (Early Hip Dysplasia)",
		severity: "MILD",
		conditionStatus: "ACTIVE",
		dataSource: "TEST_CONFIRMED",
		diagnosedDate: "2026-02-18",
		diagnosedByStaffId: SEED_OWNER_EMPLOYEE.employeeId,
		diagnosedByName: OWNER_ACTOR_DISPLAY_NAME,
		externalClinicName: null,
		managementNotes:
			"ควบคุมน้ำหนักตัวให้อยู่ในช่วง 10.5–11.5 กก. เสริมอาหารบำรุงข้อ หลีกเลี่ยงการกระโดดขึ้นลงที่สูง และระวังการใช้ยากลุ่ม NSAIDs ระยะยาว",
		recordedByName: OWNER_ACTOR_DISPLAY_NAME,
		encounterCode: "ENC-202602-MW0019",
		resolvedReason: null,
	},
	{
		conditionId: 302,
		conditionName: "โรคผิวหนังภูมิแพ้ (Canine Atopic Dermatitis)",
		severity: "MODERATE",
		conditionStatus: "CONTROLLED",
		dataSource: "CLINICIAN_OBSERVED",
		diagnosedDate: "2024-08-15",
		diagnosedByStaffId: SEED_OWNER_EMPLOYEE.employeeId,
		diagnosedByName: OWNER_ACTOR_DISPLAY_NAME,
		externalClinicName: null,
		managementNotes:
			"ควบคุมอาการได้ดีด้วยอาหารสูตร Hypoallergenic และอาบแชมพูยาลดการอักเสบทุก 2 สัปดาห์ หลีกเลี่ยงขนมที่มีโปรตีนไก่",
		recordedByName: OWNER_ACTOR_DISPLAY_NAME,
		encounterCode: "ENC-202408-AK0022",
		resolvedReason: null,
	},
	{
		conditionId: 303,
		conditionName: "กระเพาะอาหารอักเสบเรื้อรัง (Chronic Gastritis)",
		severity: "MILD",
		conditionStatus: "RESOLVED",
		dataSource: "CLINICIAN_OBSERVED",
		diagnosedDate: "2024-11-03",
		diagnosedByStaffId: SEED_OWNER_EMPLOYEE.employeeId,
		diagnosedByName: OWNER_ACTOR_DISPLAY_NAME,
		externalClinicName: null,
		managementNotes:
			"ปรับมื้ออาหารเป็นมื้อเล็กวันละ 3 มื้อและให้ยาลดกรดจนครบคอร์ส อาการอาเจียนหายขาดแล้ว",
		recordedByName: OWNER_ACTOR_DISPLAY_NAME,
		encounterCode: "ENC-202411-CM0007",
		resolvedReason: "ติดตามอาการครบ 6 เดือนไม่พบการอาเจียนซ้ำ สิ้นสุดการรักษาต่อเนื่องแล้ว",
	},
];

const MOCK_ALERTS_DECEASED: readonly z.input<typeof petMedicalAlertSchema>[] = [
	{
		alertId: 31,
		category: "ANESTHESIA_RISK",
		title: "ความเสี่ยงสูงต่อการวางยาสลบ (Anesthesia Risk)",
		description:
			"ภาวะไตเรื้อรังระยะที่ 3 ร่วมกับลิ้นหัวใจรั่วระยะ B2 ต้องประเมินผลเลือดและปรับสูตรยาสลบเฉพาะทางก่อนหัตถการทุกครั้ง",
		severity: "CRITICAL",
		effectiveFrom: "2025-09-14",
		encounterCode: "ENC-202509-JT0003",
	},
];

const MOCK_ALLERGIES_DECEASED: readonly PetAllergyDto[] = [
	{
		allergyId: 311,
		allergyType: "MEDICATION",
		allergenName: "Meloxicam (ยากลุ่ม NSAIDs)",
		productId: 12,
		relatedProductName: "Metacam / Meloxicam Injectable & Oral",
		reactionDescription:
			"เกิดภาวะหายใจลำบาก ความดันตก และอาเจียนปนเลือดเฉียบพลันหลังได้รับยา ต้องให้การช่วยชีวิตฉุกเฉิน (Anaphylactoid & GI crisis)",
		severity: "LIFE_THREATENING",
		dataSource: "CLINICIAN_OBSERVED",
		verificationStatus: "CONFIRMED",
		identifiedDate: "2024-10-08",
		recordedByName: OWNER_ACTOR_DISPLAY_NAME,
		verifiedByName: OWNER_ACTOR_DISPLAY_NAME,
		verifiedAt: "2024-10-08",
		refutedOrResolvedReason: null,
		encounterCode: "ENC-202410-BL0031",
		notes: "ห้ามใช้ยา Meloxicam และยากลุ่ม NSAIDs ทุกชนิดโดยเด็ดขาด",
	},
];

const MOCK_CONDITIONS_DECEASED: readonly PetChronicConditionDto[] = [
	{
		conditionId: 321,
		conditionName: "โรคไตเรื้อรังระยะที่ 3 (Chronic Kidney Disease Stage 3)",
		severity: "SEVERE",
		conditionStatus: "ACTIVE",
		dataSource: "EXTERNAL_RECORD",
		diagnosedDate: "2025-03-20",
		diagnosedByStaffId: null,
		diagnosedByName: null,
		externalClinicName: "โรงพยาบาลสัตว์ทองหล่อ",
		managementNotes:
			"ควบคุมอาหารสูตรโรคไต (Renal Diet) ให้สารน้ำใต้ผิวหนังสัปดาห์ละ 3 ครั้ง และห้ามใช้ยาที่มีพิษต่อไตหรือกลุ่ม NSAIDs",
		recordedByName: OWNER_ACTOR_DISPLAY_NAME,
		encounterCode: "ENC-202509-JT0003",
		resolvedReason: null,
	},
	{
		conditionId: 322,
		conditionName: "ภาวะลิ้นหัวใจไมทรัลเสื่อมระยะ B2 (MMVD Stage B2)",
		severity: "MODERATE",
		conditionStatus: "CONTROLLED",
		dataSource: "TEST_CONFIRMED",
		diagnosedDate: "2025-09-14",
		diagnosedByStaffId: SEED_OWNER_EMPLOYEE.employeeId,
		diagnosedByName: OWNER_ACTOR_DISPLAY_NAME,
		externalClinicName: null,
		managementNotes:
			"รับประทานยา Pimobendan ต่อเนื่องวันละ 2 ครั้ง ติดตามอัตราการหายใจขณะหลับและอัลตราซาวนด์หัวใจทุก 6 เดือน",
		recordedByName: OWNER_ACTOR_DISPLAY_NAME,
		encounterCode: "ENC-202509-JT0003",
		resolvedReason: null,
	},
];

const MOCK_ALERTS_CHAO_KUAY: readonly z.input<typeof petMedicalAlertSchema>[] =
	[
		{
			alertId: 914101,
			category: "MEDICATION_PRECAUTION",
			title: "หลีกเลี่ยงยากลุ่ม Aminopenicillin (Amoxicillin / Ampicillin)",
			description:
				"มีประวัติลมพิษเฉียบพลันและหน้าบวมหลังได้รับยา Amoxicillin — เลือกใช้ยากลุ่มอื่นที่ไม่เกิดการแพ้ข้ามกลุ่มและเฝ้าระวังอาการช็อก",
			severity: "CRITICAL",
			effectiveFrom: "2025-10-14",
			encounterCode: "ENC-202612-EM0014",
		},
	];

const MOCK_ALLERGIES_CHAO_KUAY: readonly PetAllergyDto[] = [
	{
		allergyId: 914101,
		allergyType: "MEDICATION",
		allergenName: "Amoxicillin",
		productId: 11,
		relatedProductName: "Amoxicillin / Clavulanic Acid (Synulox)",
		reactionDescription: "ลมพิษเฉียบพลันและบวมบริเวณใบหน้าภายใน 30 นาทีหลังรับประทานยา",
		severity: "SEVERE",
		dataSource: "CLINICIAN_OBSERVED",
		verificationStatus: "CONFIRMED",
		identifiedDate: "2025-10-14",
		recordedByName: "น.สพ. สมศักดิ์ รักสัตว์",
		verifiedByName: OWNER_ACTOR_DISPLAY_NAME,
		verifiedAt: "2025-10-14",
		refutedOrResolvedReason: null,
		encounterCode: "ENC-202612-EM0014",
		notes: "หลีกเลี่ยงยากลุ่ม Penicillin ในกรณีฉุกเฉิน",
	},
];

const MOCK_CONDITIONS_LUCKY: readonly PetChronicConditionDto[] = [
	{
		conditionId: 910601,
		conditionName: "โรคไตเรื้อรังระยะที่ 2 (CKD Stage 2)",
		severity: "MODERATE",
		conditionStatus: "CONTROLLED",
		dataSource: "TEST_CONFIRMED",
		diagnosedDate: "2026-04-12",
		diagnosedByStaffId: SEED_OWNER_EMPLOYEE.employeeId,
		diagnosedByName: OWNER_ACTOR_DISPLAY_NAME,
		externalClinicName: null,
		managementNotes: "หลีกเลี่ยงยา NSAIDs และจำกัดโปรตีน/ฟอสฟอรัสด้วยอาหารสูตรโรคไต",
		recordedByName: OWNER_ACTOR_DISPLAY_NAME,
		encounterCode: "ENC-202612-WK0003",
		resolvedReason: null,
	},
];

const MOCK_ALERTS_SOMCHAI: readonly z.input<typeof petMedicalAlertSchema>[] = [
	{
		alertId: 915101,
		category: "ANESTHESIA_RISK",
		title: "เฝ้าระวังโรคหัวใจลิ้นหัวใจเสื่อม (MMVD) ก่อนวางยาสลบ",
		description:
			"ตรวจพบเสียงหัวใจรั่วระดับ 3/6 ควรประเมิน Echocardiogram และลดอัตราการให้สารน้ำเข้าหลอดเลือดดำก่อนทำหัตถการทันตกรรม",
		severity: "HIGH",
		effectiveFrom: "2026-07-08",
		encounterCode: "ENC-202612-AA0006",
	},
];

const MOCK_CONDITIONS_SOMCHAI: readonly PetChronicConditionDto[] = [
	{
		conditionId: 915101,
		conditionName: "โรคลิ้นหัวใจไมตรัลเสื่อม (MMVD Stage B2)",
		severity: "MODERATE",
		conditionStatus: "ACTIVE",
		dataSource: "TEST_CONFIRMED",
		diagnosedDate: "2026-07-08",
		diagnosedByStaffId: SEED_OWNER_EMPLOYEE.employeeId,
		diagnosedByName: OWNER_ACTOR_DISPLAY_NAME,
		externalClinicName: null,
		managementNotes:
			"รับประทานยา Pimobendan ต่อเนื่อง หลีกเลี่ยงความเครียดและการให้สารน้ำปริมาณมากอย่างรวดเร็ว",
		recordedByName: OWNER_ACTOR_DISPLAY_NAME,
		encounterCode: "ENC-202612-AA0006",
		resolvedReason: null,
	},
];

const MOCK_ALLERGIES_BIGBIKE: readonly PetAllergyDto[] = [
	{
		allergyId: 915401,
		allergyType: "MEDICATION",
		allergenName: "Cephalexin",
		productId: null,
		relatedProductName: "Rilexine 300 mg",
		reactionDescription: "อาเจียนรุนแรงและผื่นแดงที่หน้าท้องหลังได้รับยา",
		severity: "MODERATE",
		dataSource: "CLINICIAN_OBSERVED",
		verificationStatus: "CONFIRMED",
		identifiedDate: "2026-11-28",
		recordedByName: "สพ.ญ. พิมพ์ชนก ใจดี",
		verifiedByName: OWNER_ACTOR_DISPLAY_NAME,
		verifiedAt: "2026-11-28",
		refutedOrResolvedReason: null,
		encounterCode: "ENC-202612-AA0009",
		notes: "หลีกเลี่ยงยา Cephalosporin รุ่นที่ 1",
	},
];

const MOCK_CONDITIONS_THONGYOD: readonly PetChronicConditionDto[] = [
	{
		conditionId: 915801,
		conditionName: "กลุ่มอาการทางเดินปัสสาวะส่วนล่างในแมว (FLUTD)",
		severity: "MILD",
		conditionStatus: "CONTROLLED",
		dataSource: "CLINICIAN_OBSERVED",
		diagnosedDate: "2026-08-21",
		diagnosedByStaffId: null,
		diagnosedByName: "สพ.ญ. พิมพ์ชนก ใจดี",
		externalClinicName: null,
		managementNotes: "ควบคุมด้วยอาหารสูตร Urinary SO และกระตุ้นการดื่มน้ำ",
		recordedByName: "สพ.ญ. พิมพ์ชนก ใจดี",
		encounterCode: "ENC-202612-AA0013",
		resolvedReason: null,
	},
];

function createAssessedClearScenario(): PetAllergyRecordsSeedScenario {
	return {
		petStatus: "ACTIVE",
		allergyAssessmentStatus: "NO_KNOWN_ALLERGIES",
		conditionAssessmentStatus: "NO_KNOWN_CONDITIONS",
		lastReviewedAt: "2026-12-01",
		lastReviewedByName: OWNER_ACTOR_DISPLAY_NAME,
		medicalAlerts: [],
		allergies: [],
		chronicConditions: [],
	};
}

function createUnassessedScenario(): PetAllergyRecordsSeedScenario {
	return {
		petStatus: "ACTIVE",
		allergyAssessmentStatus: "UNASSESSED",
		conditionAssessmentStatus: "UNASSESSED",
		lastReviewedAt: null,
		lastReviewedByName: null,
		medicalAlerts: [],
		allergies: [],
		chronicConditions: [],
	};
}

export const SEED_ALLERGY_RECORDS_SCENARIOS_BY_PET_ID: Readonly<
	Record<number, PetAllergyRecordsSeedScenario>
> = {
	1: {
		petStatus: "ACTIVE",
		allergyAssessmentStatus: "HAS_ALLERGIES",
		conditionAssessmentStatus: "HAS_CONDITIONS",
		lastReviewedAt: "2026-11-02",
		lastReviewedByName: OWNER_ACTOR_DISPLAY_NAME,
		medicalAlerts: MOCK_ALERTS_FULL,
		allergies: MOCK_ALLERGIES_FULL,
		chronicConditions: MOCK_CONDITIONS_FULL,
	},
	2: createUnassessedScenario(),
	3: {
		petStatus: "DECEASED",
		allergyAssessmentStatus: "HAS_ALLERGIES",
		conditionAssessmentStatus: "HAS_CONDITIONS",
		lastReviewedAt: "2026-09-10",
		lastReviewedByName: OWNER_ACTOR_DISPLAY_NAME,
		medicalAlerts: MOCK_ALERTS_DECEASED,
		allergies: MOCK_ALLERGIES_DECEASED,
		chronicConditions: MOCK_CONDITIONS_DECEASED,
	},
	4: {
		petStatus: "ACTIVE",
		allergyAssessmentStatus: "NO_KNOWN_ALLERGIES",
		conditionAssessmentStatus: "NO_KNOWN_CONDITIONS",
		lastReviewedAt: "2026-11-18",
		lastReviewedByName: OWNER_ACTOR_DISPLAY_NAME,
		medicalAlerts: [],
		allergies: [],
		chronicConditions: [],
	},
	9141: {
		petStatus: "ACTIVE",
		allergyAssessmentStatus: "HAS_ALLERGIES",
		conditionAssessmentStatus: "NO_KNOWN_CONDITIONS",
		lastReviewedAt: "2026-12-21",
		lastReviewedByName: "น.สพ. สมศักดิ์ รักสัตว์",
		medicalAlerts: MOCK_ALERTS_CHAO_KUAY,
		allergies: MOCK_ALLERGIES_CHAO_KUAY,
		chronicConditions: [],
	},
	9105: createAssessedClearScenario(),
	9106: {
		petStatus: "ACTIVE",
		allergyAssessmentStatus: "NO_KNOWN_ALLERGIES",
		conditionAssessmentStatus: "HAS_CONDITIONS",
		lastReviewedAt: "2026-12-21",
		lastReviewedByName: "สพ.ญ. พิมพ์ชนก ใจดี",
		medicalAlerts: [],
		allergies: [],
		chronicConditions: MOCK_CONDITIONS_LUCKY,
	},
	9107: createAssessedClearScenario(),
	9150: createAssessedClearScenario(),
	9151: {
		petStatus: "ACTIVE",
		allergyAssessmentStatus: "UNASSESSED",
		conditionAssessmentStatus: "HAS_CONDITIONS",
		lastReviewedAt: "2026-12-21",
		lastReviewedByName: "สพ.ญ. พิมพ์ชนก ใจดี",
		medicalAlerts: MOCK_ALERTS_SOMCHAI,
		allergies: [],
		chronicConditions: MOCK_CONDITIONS_SOMCHAI,
	},
	9152: createAssessedClearScenario(),
	9153: createAssessedClearScenario(),
	9154: {
		petStatus: "ACTIVE",
		allergyAssessmentStatus: "HAS_ALLERGIES",
		conditionAssessmentStatus: "NO_KNOWN_CONDITIONS",
		lastReviewedAt: "2026-11-28",
		lastReviewedByName: "สพ.ญ. พิมพ์ชนก ใจดี",
		medicalAlerts: [],
		allergies: MOCK_ALLERGIES_BIGBIKE,
		chronicConditions: [],
	},
	9155: createAssessedClearScenario(),
	9156: createAssessedClearScenario(),
	9157: createAssessedClearScenario(),
	9158: {
		petStatus: "ACTIVE",
		allergyAssessmentStatus: "NO_KNOWN_ALLERGIES",
		conditionAssessmentStatus: "HAS_CONDITIONS",
		lastReviewedAt: "2026-12-01",
		lastReviewedByName: "สพ.ญ. พิมพ์ชนก ใจดี",
		medicalAlerts: [],
		allergies: [],
		chronicConditions: MOCK_CONDITIONS_THONGYOD,
	},
	9159: createAssessedClearScenario(),
	9160: createAssessedClearScenario(),
	9161: createAssessedClearScenario(),
	9162: createUnassessedScenario(),
	9163: createAssessedClearScenario(),
	9164: createUnassessedScenario(),
	9165: createAssessedClearScenario(),
	9166: createAssessedClearScenario(),
};
