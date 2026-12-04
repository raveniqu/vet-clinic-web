import { useParams } from "@tanstack/react-router";

export type PreventiveCategory = "VACCINE" | "DEWORMING" | "PARASITE_CONTROL";

export type VaccinePlanStatus =
	| "OVERDUE"
	| "DUE"
	| "PLANNED"
	| "SKIPPED"
	| "CANCELLED";

export type VaccinationSource =
	| "IN_CLINIC"
	| "EXTERNAL_CLINIC"
	| "OWNER_REPORTED";

export type VerificationStatus =
	| "VERIFIED_IN_CLINIC"
	| "DOCUMENT_VERIFIED"
	| "UNVERIFIED_OWNER_REPORT";

export type AdministrationRoute =
	| "SUBCUTANEOUS"
	| "INTRAMUSCULAR"
	| "ORAL"
	| "TOPICAL"
	| "INTRANASAL";

export type PetBookStatus = "ACTIVE" | "DECEASED";

export interface VaccineSafetyAlertMock {
	alertId: number;
	type: "VACCINE_ALLERGY" | "ADVERSE_REACTION";
	vaccineName: string;
	reactionSummary: string;
	severity: "MILD" | "MODERATE" | "SEVERE";
	verificationStatus: "CONFIRMED" | "SUSPECTED";
	recordedDate: string;
}

export interface LinkedAppointmentMock {
	appointmentId: number;
	appointmentCode: string;
	scheduledAt: string;
}

export interface PetVaccinePlanMock {
	planId: number;
	category: PreventiveCategory;
	itemName: string;
	doseSequence: string | null;
	targetDiseases: string;
	plannedDueDate: string;
	earliestValidDate: string | null;
	latestValidDate: string | null;
	planStatus: VaccinePlanStatus;
	plannedByName: string;
	skipOrCancelReason: string | null;
	linkedAppointment: LinkedAppointmentMock | null;
}

export interface VaccineAttachmentMock {
	attachmentId: number;
	fileName: string;
	fileSizeLabel: string;
	uploadedAt: string;
}

export interface PetVaccineHistoryMock {
	recordId: number;
	category: PreventiveCategory;
	itemName: string;
	vaccineCategory: "CORE" | "NON_CORE" | null;
	targetDiseases: string;
	administeredDate: string;
	administeredAt: string | null;
	source: VaccinationSource;
	verificationStatus: VerificationStatus;
	nextDueDate: string | null;
	adverseReactionObserved: boolean;
	adverseReactionSummary: string | null;
	lotNumber: string | null;
	expiryDate: string | null;
	manufacturer: string | null;
	doseVolume: string | null;
	route: AdministrationRoute | null;
	injectionSite: string | null;
	administeredByName: string | null;
	responsibleVetName: string | null;
	branchName: string | null;
	externalClinicName: string | null;
	externalVetName: string | null;
	encounterCode: string | null;
	notes: string | null;
	attachments: readonly VaccineAttachmentMock[];
}

export interface PetVaccineBookScenarioMock {
	petStatus: PetBookStatus;
	referenceDate: string;
	safetyAlerts: readonly VaccineSafetyAlertMock[];
	plans: readonly PetVaccinePlanMock[];
	history: readonly PetVaccineHistoryMock[];
}

const REFERENCE_DATE_ISO = "2026-12-01";

const MOCK_VACCINE_SAFETY_ALERTS_FULL: readonly VaccineSafetyAlertMock[] = [
	{
		alertId: 1,
		type: "ADVERSE_REACTION",
		vaccineName: "Nobivac Rabies (วัคซีนป้องกันโรคพิษสุนัขบ้า)",
		reactionSummary:
			"เคยพบอาการบวมแดงเล็กน้อยบริเวณจุดฉีดและซึมประมาณ 1 วัน แนะนำเฝ้าระวังหลังฉีดอย่างน้อย 30 นาทีและพิจารณาให้ยาแก้แพ้ก่อนฉีดตามดุลยพินิจสัตวแพทย์",
		severity: "MILD",
		verificationStatus: "CONFIRMED",
		recordedDate: "2025-11-19",
	},
];

const MOCK_VACCINE_PLANS_FULL: readonly PetVaccinePlanMock[] = [
	{
		planId: 101,
		category: "VACCINE",
		itemName: "วัคซีนป้องกันโรคพิษสุนัขบ้า (Rabies)",
		doseSequence: "เข็มกระตุ้นประจำปี",
		targetDiseases: "โรคพิษสุนัขบ้า",
		plannedDueDate: "2026-11-19",
		earliestValidDate: "2026-11-12",
		latestValidDate: "2026-12-03",
		planStatus: "OVERDUE",
		plannedByName: "น.สพ. สมศักดิ์ มักแมวมาก",
		skipOrCancelReason: null,
		linkedAppointment: null,
	},
	{
		planId: 102,
		category: "PARASITE_CONTROL",
		itemName: "ป้องกันเห็บหมัด & พยาธิหนอนหัวใจ (รายเดือน)",
		doseSequence: "รอบเดือน ธ.ค. 2569",
		targetDiseases: "เห็บ หมัด ไรขี้เรื้อน พยาธิหนอนหัวใจ",
		plannedDueDate: "2026-12-05",
		earliestValidDate: null,
		latestValidDate: null,
		planStatus: "DUE",
		plannedByName: "น.สพ. สมศักดิ์ มักแมวมาก",
		skipOrCancelReason: null,
		linkedAppointment: {
			appointmentId: 401,
			appointmentCode: "APT-202612-GH0014",
			scheduledAt: "2026-12-05T10:00:00+07:00",
		},
	},
	{
		planId: 103,
		category: "DEWORMING",
		itemName: "โปรแกรมถ่ายพยาธิภายใน (ทุก 3 เดือน)",
		doseSequence: "รอบไตรมาส 1/2570",
		targetDiseases: "พยาธิตัวกลม พยาธิปากขอ พยาธิแส้ม้า พยาธิตัวตืด",
		plannedDueDate: "2027-01-15",
		earliestValidDate: null,
		latestValidDate: null,
		planStatus: "PLANNED",
		plannedByName: "น.สพ. สมศักดิ์ มักแมวมาก",
		skipOrCancelReason: null,
		linkedAppointment: null,
	},
	{
		planId: 104,
		category: "VACCINE",
		itemName: "วัคซีนรวม 5 โรคสุนัข (DHPPiL)",
		doseSequence: "เข็มกระตุ้นประจำปี",
		targetDiseases: "ไข้หัดสุนัข ตับอักเสบ ลำไส้อักเสบ พาราอินฟลูเอนซา เลปโตสไปโรซิส",
		plannedDueDate: "2027-02-18",
		earliestValidDate: "2027-02-11",
		latestValidDate: "2027-03-04",
		planStatus: "PLANNED",
		plannedByName: "น.สพ. สมศักดิ์ มักแมวมาก",
		skipOrCancelReason: null,
		linkedAppointment: null,
	},
	{
		planId: 105,
		category: "VACCINE",
		itemName: "วัคซีนหลอดลมอักเสบติดต่อ (Bordetella)",
		doseSequence: "วัคซีนทางเลือก",
		targetDiseases: "โรคหลอดลมอักเสบติดต่อในสุนัข (Kennel Cough)",
		plannedDueDate: "2026-09-10",
		earliestValidDate: null,
		latestValidDate: null,
		planStatus: "SKIPPED",
		plannedByName: "สพ.ญ. ปภาดา วรรณศิลป์",
		skipOrCancelReason:
			"เจ้าของแจ้งว่าเลี้ยงระบบปิดภายในบ้านและไม่ได้นำฝากโรงแรมสัตว์ สัตวแพทย์จึงเห็นควรข้ามรอบนี้",
		linkedAppointment: null,
	},
];

const MOCK_VACCINE_HISTORY_FULL: readonly PetVaccineHistoryMock[] = [
	{
		recordId: 1001,
		category: "PARASITE_CONTROL",
		itemName: "NexGard Spectra (7.5–15 kg)",
		vaccineCategory: null,
		targetDiseases: "เห็บ หมัด ไรขี้เรื้อน พยาธิหนอนหัวใจ พยาธิทางเดินอาหาร",
		administeredDate: "2026-11-05",
		administeredAt: "2026-11-05T14:20:00+07:00",
		source: "IN_CLINIC",
		verificationStatus: "VERIFIED_IN_CLINIC",
		nextDueDate: "2026-12-05",
		adverseReactionObserved: false,
		adverseReactionSummary: null,
		lotNumber: "NX-2609M1",
		expiryDate: "2028-04-30",
		manufacturer: "Boehringer Ingelheim",
		doseVolume: "1 เม็ดเคี้ยว (น้ำหนัก 11.4 กก.)",
		route: "ORAL",
		injectionSite: null,
		administeredByName: "ผู้ช่วย กิตติภพ สุขใจ",
		responsibleVetName: "น.สพ. สมศักดิ์ มักแมวมาก",
		branchName: "สาขาหลัก",
		externalClinicName: null,
		externalVetName: null,
		encounterCode: "ENC-202611-UD0021",
		notes: "กินยาเม็ดเคี้ยวได้หมด ไม่พบอาการอาเจียนหลังรับยา",
		attachments: [],
	},
	{
		recordId: 1002,
		category: "DEWORMING",
		itemName: "Drontal Plus Flavour",
		vaccineCategory: null,
		targetDiseases: "พยาธิตัวกลม พยาธิปากขอ พยาธิแส้ม้า พยาธิตัวตืด",
		administeredDate: "2026-10-15",
		administeredAt: "2026-10-15T11:10:00+07:00",
		source: "IN_CLINIC",
		verificationStatus: "VERIFIED_IN_CLINIC",
		nextDueDate: "2027-01-15",
		adverseReactionObserved: false,
		adverseReactionSummary: null,
		lotNumber: "DR-2604K8",
		expiryDate: "2028-03-31",
		manufacturer: "Elanco",
		doseVolume: "1.25 เม็ด (ตามน้ำหนัก 11.2 กก.)",
		route: "ORAL",
		injectionSite: null,
		administeredByName: "ผู้ช่วย กิตติภพ สุขใจ",
		responsibleVetName: "น.สพ. สมศักดิ์ มักแมวมาก",
		branchName: "สาขาหลัก",
		externalClinicName: null,
		externalVetName: null,
		encounterCode: "ENC-202610-TC0009",
		notes: "ป้อนพร้อมตรวจสุขภาพประจำไตรมาส",
		attachments: [],
	},
	{
		recordId: 1003,
		category: "PARASITE_CONTROL",
		itemName: "NexGard Spectra (7.5–15 kg)",
		vaccineCategory: null,
		targetDiseases: "เห็บ หมัด ไรขี้เรื้อน พยาธิหนอนหัวใจ",
		administeredDate: "2026-10-05",
		administeredAt: null,
		source: "OWNER_REPORTED",
		verificationStatus: "UNVERIFIED_OWNER_REPORT",
		nextDueDate: "2026-11-05",
		adverseReactionObserved: false,
		adverseReactionSummary: null,
		lotNumber: null,
		expiryDate: null,
		manufacturer: "Boehringer Ingelheim",
		doseVolume: "1 เม็ดเคี้ยว",
		route: "ORAL",
		injectionSite: null,
		administeredByName: null,
		responsibleVetName: null,
		branchName: null,
		externalClinicName: null,
		externalVetName: null,
		encounterCode: null,
		notes: "เจ้าของแจ้งว่าป้อนเม็ดยาที่ซื้อสำรองไว้เองที่บ้าน ไม่มีใบเสร็จแนบ",
		attachments: [],
	},
	{
		recordId: 1004,
		category: "PARASITE_CONTROL",
		itemName: "NexGard Spectra (7.5–15 kg)",
		vaccineCategory: null,
		targetDiseases: "เห็บ หมัด ไรขี้เรื้อน พยาธิหนอนหัวใจ",
		administeredDate: "2026-09-05",
		administeredAt: "2026-09-05T16:05:00+07:00",
		source: "IN_CLINIC",
		verificationStatus: "VERIFIED_IN_CLINIC",
		nextDueDate: "2026-10-05",
		adverseReactionObserved: false,
		adverseReactionSummary: null,
		lotNumber: "NX-2607C3",
		expiryDate: "2028-01-31",
		manufacturer: "Boehringer Ingelheim",
		doseVolume: "1 เม็ดเคี้ยว",
		route: "ORAL",
		injectionSite: null,
		administeredByName: "ผู้ช่วย กิตติภพ สุขใจ",
		responsibleVetName: "สพ.ญ. ปภาดา วรรณศิลป์",
		branchName: "สาขาหลัก",
		externalClinicName: null,
		externalVetName: null,
		encounterCode: "ENC-202609-RA0033",
		notes: null,
		attachments: [],
	},
	{
		recordId: 1005,
		category: "PARASITE_CONTROL",
		itemName: "NexGard Spectra (7.5–15 kg)",
		vaccineCategory: null,
		targetDiseases: "เห็บ หมัด ไรขี้เรื้อน พยาธิหนอนหัวใจ",
		administeredDate: "2026-08-05",
		administeredAt: "2026-08-05T10:30:00+07:00",
		source: "IN_CLINIC",
		verificationStatus: "VERIFIED_IN_CLINIC",
		nextDueDate: "2026-09-05",
		adverseReactionObserved: false,
		adverseReactionSummary: null,
		lotNumber: "NX-2607C3",
		expiryDate: "2028-01-31",
		manufacturer: "Boehringer Ingelheim",
		doseVolume: "1 เม็ดเคี้ยว",
		route: "ORAL",
		injectionSite: null,
		administeredByName: "ผู้ช่วย กิตติภพ สุขใจ",
		responsibleVetName: "น.สพ. สมศักดิ์ มักแมวมาก",
		branchName: "สาขาหลัก",
		externalClinicName: null,
		externalVetName: null,
		encounterCode: "ENC-202608-QZ0012",
		notes: null,
		attachments: [],
	},
	{
		recordId: 1006,
		category: "DEWORMING",
		itemName: "Drontal Plus Flavour",
		vaccineCategory: null,
		targetDiseases: "พยาธิตัวกลม พยาธิปากขอ พยาธิแส้ม้า พยาธิตัวตืด",
		administeredDate: "2026-07-12",
		administeredAt: "2026-07-12T15:00:00+07:00",
		source: "IN_CLINIC",
		verificationStatus: "VERIFIED_IN_CLINIC",
		nextDueDate: "2026-10-15",
		adverseReactionObserved: false,
		adverseReactionSummary: null,
		lotNumber: "DR-2602F5",
		expiryDate: "2027-12-31",
		manufacturer: "Elanco",
		doseVolume: "1.25 เม็ด",
		route: "ORAL",
		injectionSite: null,
		administeredByName: "ผู้ช่วย กิตติภพ สุขใจ",
		responsibleVetName: "สพ.ญ. ปภาดา วรรณศิลป์",
		branchName: "สาขาหลัก",
		externalClinicName: null,
		externalVetName: null,
		encounterCode: "ENC-202607-PY0018",
		notes: null,
		attachments: [],
	},
	{
		recordId: 1007,
		category: "PARASITE_CONTROL",
		itemName: "NexGard Spectra (7.5–15 kg)",
		vaccineCategory: null,
		targetDiseases: "เห็บ หมัด ไรขี้เรื้อน พยาธิหนอนหัวใจ",
		administeredDate: "2026-07-05",
		administeredAt: "2026-07-05T13:45:00+07:00",
		source: "IN_CLINIC",
		verificationStatus: "VERIFIED_IN_CLINIC",
		nextDueDate: "2026-08-05",
		adverseReactionObserved: false,
		adverseReactionSummary: null,
		lotNumber: "NX-2605A2",
		expiryDate: "2027-11-30",
		manufacturer: "Boehringer Ingelheim",
		doseVolume: "1 เม็ดเคี้ยว",
		route: "ORAL",
		injectionSite: null,
		administeredByName: "ผู้ช่วย กิตติภพ สุขใจ",
		responsibleVetName: "น.สพ. สมศักดิ์ มักแมวมาก",
		branchName: "สาขาหลัก",
		externalClinicName: null,
		externalVetName: null,
		encounterCode: "ENC-202607-NX0007",
		notes: null,
		attachments: [],
	},
	{
		recordId: 1008,
		category: "DEWORMING",
		itemName: "ยาถ่ายพยาธิแบบเม็ด (ไม่ระบุยี่ห้อ)",
		vaccineCategory: null,
		targetDiseases: "พยาธิภายในทางเดินอาหาร",
		administeredDate: "2026-04-10",
		administeredAt: null,
		source: "OWNER_REPORTED",
		verificationStatus: "UNVERIFIED_OWNER_REPORT",
		nextDueDate: "2026-07-12",
		adverseReactionObserved: false,
		adverseReactionSummary: null,
		lotNumber: null,
		expiryDate: null,
		manufacturer: null,
		doseVolume: "1 เม็ด",
		route: "ORAL",
		injectionSite: null,
		administeredByName: null,
		responsibleVetName: null,
		branchName: null,
		externalClinicName: null,
		externalVetName: null,
		encounterCode: null,
		notes: "เจ้าของให้กินเองตามคำแนะนำจากร้านเพ็ทช็อป",
		attachments: [],
	},
	{
		recordId: 1009,
		category: "PARASITE_CONTROL",
		itemName: "Bravecto Chewable (10–20 kg)",
		vaccineCategory: null,
		targetDiseases: "เห็บ หมัด ไรขี้เรื้อน (คุ้มครอง 3 เดือน)",
		administeredDate: "2026-04-02",
		administeredAt: null,
		source: "EXTERNAL_CLINIC",
		verificationStatus: "DOCUMENT_VERIFIED",
		nextDueDate: "2026-07-05",
		adverseReactionObserved: false,
		adverseReactionSummary: null,
		lotNumber: "BR-2512T9",
		expiryDate: "2027-09-30",
		manufacturer: "MSD Animal Health",
		doseVolume: "1 เม็ดเคี้ยว",
		route: "ORAL",
		injectionSite: null,
		administeredByName: null,
		responsibleVetName: null,
		branchName: null,
		externalClinicName: "โรงพยาบาลสัตว์มิตรภาพ เชียงใหม่",
		externalVetName: "สพ.ญ. ณัฐธิดา รักษ์สัตว์",
		encounterCode: null,
		notes: "ตรวจสอบจากใบเสร็จและสติกเกอร์ในสมุดวัคซีนระหว่างไปต่างจังหวัด",
		attachments: [
			{
				attachmentId: 501,
				fileName: "ใบเสร็จ_Bravecto_รพสมิตรภาพ.jpg",
				fileSizeLabel: "920 KB",
				uploadedAt: "2026-07-05",
			},
		],
	},
	{
		recordId: 1010,
		category: "VACCINE",
		itemName: "Vanguard Plus 5/L4 (วัคซีนรวม 5 โรคสุนัข)",
		vaccineCategory: "CORE",
		targetDiseases: "ไข้หัดสุนัข ตับอักเสบ ลำไส้อักเสบ พาราอินฟลูเอนซา เลปโตสไปโรซิส",
		administeredDate: "2026-02-18",
		administeredAt: "2026-02-18T10:15:00+07:00",
		source: "IN_CLINIC",
		verificationStatus: "VERIFIED_IN_CLINIC",
		nextDueDate: "2027-02-18",
		adverseReactionObserved: false,
		adverseReactionSummary: null,
		lotNumber: "VG-5L-2601C",
		expiryDate: "2027-08-31",
		manufacturer: "Zoetis",
		doseVolume: "1.0 mL",
		route: "SUBCUTANEOUS",
		injectionSite: "ไหล่ซ้าย (Left Shoulder SC)",
		administeredByName: "น.สพ. สมศักดิ์ มักแมวมาก",
		responsibleVetName: "น.สพ. สมศักดิ์ มักแมวมาก",
		branchName: "สาขาหลัก",
		externalClinicName: null,
		externalVetName: null,
		encounterCode: "ENC-202602-MW0019",
		notes: "ตรวจร่างกายก่อนฉีดปกติ อุณหภูมิ 38.5 °C เฝ้าระวัง 30 นาทีไม่พบอาการแพ้",
		attachments: [],
	},
	{
		recordId: 1011,
		category: "VACCINE",
		itemName: "Nobivac Rabies (วัคซีนป้องกันโรคพิษสุนัขบ้า)",
		vaccineCategory: "CORE",
		targetDiseases: "โรคพิษสุนัขบ้า",
		administeredDate: "2025-11-19",
		administeredAt: "2025-11-19T14:40:00+07:00",
		source: "IN_CLINIC",
		verificationStatus: "VERIFIED_IN_CLINIC",
		nextDueDate: "2026-11-19",
		adverseReactionObserved: true,
		adverseReactionSummary:
			"พบบวมแดงบริเวณจุดฉีดและซึมเล็กน้อยภายใน 4 ชม. หลังฉีด ให้ยาแก้แพ้ Chlorpheniramine และติดตามอาการวันถัดมาหายเป็นปกติ",
		lotNumber: "NB-RB-2508A",
		expiryDate: "2027-06-30",
		manufacturer: "MSD Animal Health",
		doseVolume: "1.0 mL",
		route: "SUBCUTANEOUS",
		injectionSite: "สะโพกขวา (Right Rear Limb SC)",
		administeredByName: "น.สพ. สมศักดิ์ มักแมวมาก",
		responsibleVetName: "น.สพ. สมศักดิ์ มักแมวมาก",
		branchName: "สาขาหลัก",
		externalClinicName: null,
		externalVetName: null,
		encounterCode: "ENC-202511-KU0042",
		notes: "บันทึกเหตุการณ์ไม่พึงประสงค์ในเวชระเบียนแล้ว แนะนำนัดฉีดช่วงเช้าครั้งถัดไป",
		attachments: [],
	},
	{
		recordId: 1012,
		category: "VACCINE",
		itemName: "Vanguard Plus 5/L4 (วัคซีนรวม 5 โรคสุนัข)",
		vaccineCategory: "CORE",
		targetDiseases: "ไข้หัดสุนัข ตับอักเสบ ลำไส้อักเสบ พาราอินฟลูเอนซา เลปโตสไปโรซิส",
		administeredDate: "2025-02-15",
		administeredAt: "2025-02-15T11:25:00+07:00",
		source: "IN_CLINIC",
		verificationStatus: "VERIFIED_IN_CLINIC",
		nextDueDate: "2026-02-18",
		adverseReactionObserved: false,
		adverseReactionSummary: null,
		lotNumber: "VG-5L-2411B",
		expiryDate: "2026-05-31",
		manufacturer: "Zoetis",
		doseVolume: "1.0 mL",
		route: "SUBCUTANEOUS",
		injectionSite: "ไหล่ขวา (Right Shoulder SC)",
		administeredByName: "สพ.ญ. ปภาดา วรรณศิลป์",
		responsibleVetName: "สพ.ญ. ปภาดา วรรณศิลป์",
		branchName: "สาขาหลัก",
		externalClinicName: null,
		externalVetName: null,
		encounterCode: "ENC-202502-DN0008",
		notes: null,
		attachments: [],
	},
	{
		recordId: 1013,
		category: "VACCINE",
		itemName: "วัคซีนรวม 5 โรคสุนัข (DHPPiL)",
		vaccineCategory: "CORE",
		targetDiseases: "ไข้หัดสุนัข ตับอักเสบ ลำไส้อักเสบ พาราอินฟลูเอนซา",
		administeredDate: "2024-02-10",
		administeredAt: null,
		source: "EXTERNAL_CLINIC",
		verificationStatus: "DOCUMENT_VERIFIED",
		nextDueDate: "2025-02-15",
		adverseReactionObserved: false,
		adverseReactionSummary: null,
		lotNumber: "EX-DH-2310",
		expiryDate: "2025-10-31",
		manufacturer: "Boehringer Ingelheim",
		doseVolume: "1.0 mL",
		route: "SUBCUTANEOUS",
		injectionSite: null,
		administeredByName: null,
		responsibleVetName: null,
		branchName: null,
		externalClinicName: "โรงพยาบาลสัตว์มิตรภาพ เชียงใหม่",
		externalVetName: "สพ.ญ. ณัฐธิดา รักษ์สัตว์",
		encounterCode: null,
		notes: "คัดลอกประวัติจากสมุดวัคซีนเล่มเดิมพร้อมสติกเกอร์ล็อตและลายเซ็นสัตวแพทย์",
		attachments: [
			{
				attachmentId: 502,
				fileName: "สมุดวัคซีน_รพสมิตรภาพ_หน้า2.jpg",
				fileSizeLabel: "1.4 MB",
				uploadedAt: "2025-02-15",
			},
		],
	},
	{
		recordId: 1014,
		category: "VACCINE",
		itemName: "วัคซีนป้องกันโรคพิษสุนัขบ้า (เข็มแรก)",
		vaccineCategory: "CORE",
		targetDiseases: "โรคพิษสุนัขบ้า",
		administeredDate: "2023-08-20",
		administeredAt: null,
		source: "OWNER_REPORTED",
		verificationStatus: "UNVERIFIED_OWNER_REPORT",
		nextDueDate: "2024-08-20",
		adverseReactionObserved: false,
		adverseReactionSummary: null,
		lotNumber: null,
		expiryDate: null,
		manufacturer: null,
		doseVolume: null,
		route: "SUBCUTANEOUS",
		injectionSite: null,
		administeredByName: null,
		responsibleVetName: null,
		branchName: null,
		externalClinicName: null,
		externalVetName: null,
		encounterCode: null,
		notes:
			"เจ้าของแจ้งว่าได้รับเข็มแรกตอนอายุ 3 เดือนจากคลินิกใกล้บ้านเดิม แต่สมุดเล่มแรกสูญหาย",
		attachments: [],
	},
];

const MOCK_VACCINE_PLANS_DECEASED: readonly PetVaccinePlanMock[] = [
	{
		planId: 301,
		category: "VACCINE",
		itemName: "วัคซีนป้องกันโรคพิษสุนัขบ้า (Rabies)",
		doseSequence: "เข็มกระตุ้นประจำปี",
		targetDiseases: "โรคพิษสุนัขบ้า",
		plannedDueDate: "2026-11-28",
		earliestValidDate: null,
		latestValidDate: null,
		planStatus: "OVERDUE",
		plannedByName: "น.สพ. สมศักดิ์ มักแมวมาก",
		skipOrCancelReason: null,
		linkedAppointment: null,
	},
	{
		planId: 302,
		category: "PARASITE_CONTROL",
		itemName: "ป้องกันเห็บหมัด & พยาธิหนอนหัวใจ (รายเดือน)",
		doseSequence: "รอบเดือน ธ.ค. 2569",
		targetDiseases: "เห็บ หมัด พยาธิหนอนหัวใจ",
		plannedDueDate: "2026-12-10",
		earliestValidDate: null,
		latestValidDate: null,
		planStatus: "CANCELLED",
		plannedByName: "น.สพ. สมศักดิ์ มักแมวมาก",
		skipOrCancelReason: "ยกเลิกแผนอัตโนมัติเนื่องจากสัตว์เลี้ยงเสียชีวิต",
		linkedAppointment: null,
	},
];

const MOCK_VACCINE_HISTORY_DECEASED: readonly PetVaccineHistoryMock[] = [
	{
		recordId: 3001,
		category: "PARASITE_CONTROL",
		itemName: "Simparica Trio (20–40 kg)",
		vaccineCategory: null,
		targetDiseases: "เห็บ หมัด พยาธิหนอนหัวใจ พยาธิตัวกลม พยาธิปากขอ",
		administeredDate: "2026-09-10",
		administeredAt: "2026-09-10T10:20:00+07:00",
		source: "IN_CLINIC",
		verificationStatus: "VERIFIED_IN_CLINIC",
		nextDueDate: "2026-10-10",
		adverseReactionObserved: false,
		adverseReactionSummary: null,
		lotNumber: "SM-2606P4",
		expiryDate: "2028-02-28",
		manufacturer: "Zoetis",
		doseVolume: "1 เม็ดเคี้ยว",
		route: "ORAL",
		injectionSite: null,
		administeredByName: "ผู้ช่วย กิตติภพ สุขใจ",
		responsibleVetName: "น.สพ. สมศักดิ์ มักแมวมาก",
		branchName: "สาขาหลัก",
		externalClinicName: null,
		externalVetName: null,
		encounterCode: "ENC-202609-SB0011",
		notes: null,
		attachments: [],
	},
	{
		recordId: 3002,
		category: "VACCINE",
		itemName: "Nobivac Rabies (วัคซีนป้องกันโรคพิษสุนัขบ้า)",
		vaccineCategory: "CORE",
		targetDiseases: "โรคพิษสุนัขบ้า",
		administeredDate: "2025-11-28",
		administeredAt: "2025-11-28T15:00:00+07:00",
		source: "IN_CLINIC",
		verificationStatus: "VERIFIED_IN_CLINIC",
		nextDueDate: "2026-11-28",
		adverseReactionObserved: false,
		adverseReactionSummary: null,
		lotNumber: "NB-RB-2508A",
		expiryDate: "2027-06-30",
		manufacturer: "MSD Animal Health",
		doseVolume: "1.0 mL",
		route: "SUBCUTANEOUS",
		injectionSite: "สะโพกขวา (Right Rear Limb SC)",
		administeredByName: "น.สพ. สมศักดิ์ มักแมวมาก",
		responsibleVetName: "น.สพ. สมศักดิ์ มักแมวมาก",
		branchName: "สาขาหลัก",
		externalClinicName: null,
		externalVetName: null,
		encounterCode: "ENC-202511-LV0029",
		notes: null,
		attachments: [],
	},
	{
		recordId: 3003,
		category: "VACCINE",
		itemName: "Vanguard Plus 5/L4 (วัคซีนรวม 5 โรคสุนัข)",
		vaccineCategory: "CORE",
		targetDiseases: "ไข้หัดสุนัข ตับอักเสบ ลำไส้อักเสบ พาราอินฟลูเอนซา เลปโตสไปโรซิส",
		administeredDate: "2025-08-22",
		administeredAt: "2025-08-22T09:50:00+07:00",
		source: "IN_CLINIC",
		verificationStatus: "VERIFIED_IN_CLINIC",
		nextDueDate: "2026-08-22",
		adverseReactionObserved: false,
		adverseReactionSummary: null,
		lotNumber: "VG-5L-2504D",
		expiryDate: "2026-12-31",
		manufacturer: "Zoetis",
		doseVolume: "1.0 mL",
		route: "SUBCUTANEOUS",
		injectionSite: "ไหล่ซ้าย (Left Shoulder SC)",
		administeredByName: "สพ.ญ. ปภาดา วรรณศิลป์",
		responsibleVetName: "สพ.ญ. ปภาดา วรรณศิลป์",
		branchName: "สาขาหลัก",
		externalClinicName: null,
		externalVetName: null,
		encounterCode: "ENC-202508-HS0005",
		notes: null,
		attachments: [],
	},
	{
		recordId: 3004,
		category: "DEWORMING",
		itemName: "Drontal Plus XL",
		vaccineCategory: null,
		targetDiseases: "พยาธิตัวกลม พยาธิปากขอ พยาธิแส้ม้า พยาธิตัวตืด",
		administeredDate: "2025-05-14",
		administeredAt: "2025-05-14T11:30:00+07:00",
		source: "IN_CLINIC",
		verificationStatus: "VERIFIED_IN_CLINIC",
		nextDueDate: "2025-08-22",
		adverseReactionObserved: false,
		adverseReactionSummary: null,
		lotNumber: "DR-XL-2501A",
		expiryDate: "2027-01-31",
		manufacturer: "Elanco",
		doseVolume: "1 เม็ด (สุนัขพันธุ์ใหญ่)",
		route: "ORAL",
		injectionSite: null,
		administeredByName: "ผู้ช่วย กิตติภพ สุขใจ",
		responsibleVetName: "น.สพ. สมศักดิ์ มักแมวมาก",
		branchName: "สาขาหลัก",
		externalClinicName: null,
		externalVetName: null,
		encounterCode: "ENC-202505-FQ0016",
		notes: null,
		attachments: [],
	},
];

const MOCK_SCENARIOS_BY_PET_ID: Record<string, PetVaccineBookScenarioMock> = {
	"1": {
		petStatus: "ACTIVE",
		referenceDate: REFERENCE_DATE_ISO,
		safetyAlerts: MOCK_VACCINE_SAFETY_ALERTS_FULL,
		plans: MOCK_VACCINE_PLANS_FULL,
		history: MOCK_VACCINE_HISTORY_FULL,
	},
	"2": {
		petStatus: "ACTIVE",
		referenceDate: REFERENCE_DATE_ISO,
		safetyAlerts: [],
		plans: [],
		history: [],
	},
	"3": {
		petStatus: "DECEASED",
		referenceDate: REFERENCE_DATE_ISO,
		safetyAlerts: [],
		plans: MOCK_VACCINE_PLANS_DECEASED,
		history: MOCK_VACCINE_HISTORY_DECEASED,
	},
};

export function usePetVaccineBookMock() {
	const { petId } = useParams({ from: "/_private/pets/$petId" });
	const scenario =
		MOCK_SCENARIOS_BY_PET_ID[petId] ?? MOCK_SCENARIOS_BY_PET_ID["1"];

	const overduePlanCount = scenario.plans.filter(
		(plan) => plan.planStatus === "OVERDUE",
	).length;
	const duePlanCount = scenario.plans.filter(
		(plan) => plan.planStatus === "DUE",
	).length;

	const urgentPlanCount =
		scenario.petStatus === "DECEASED" ? 0 : overduePlanCount + duePlanCount;

	return {
		petId,
		petStatus: scenario.petStatus,
		referenceDate: scenario.referenceDate,
		safetyAlerts: scenario.safetyAlerts,
		plans: scenario.plans,
		history: scenario.history,
		overduePlanCount,
		duePlanCount,
		urgentPlanCount,
		hasOverduePlan: scenario.petStatus !== "DECEASED" && overduePlanCount > 0,
	};
}
