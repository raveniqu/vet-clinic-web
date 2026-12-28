import {
	SEED_ASSISTANT_MINT_EMPLOYEE,
	SEED_OWNER_EMPLOYEE,
} from "#/client/caches/employees/mocks/employees.mock-seed";
import { getRealSeedParty } from "#/client/caches/shared/real-parties.mock-seed";
import {
	addDaysToIsoDate,
	buildBangkokIsoDateTime,
} from "#/client/shared/helpers/bangkok-time.helper";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import {
	buildSampleConsentSignaturePngDataUrl,
	buildSampleDiagnosticPdfDataUrl,
	buildSampleDiagnosticPngDataUrl,
} from "#/shared/helpers/sample-diagnostic-media.helper";
import type {
	DiagnosticCatalogStatusDto,
	DiagnosticExecutionModeDto,
	DiagnosticTypeDto,
} from "#/shared/schemas/encounters/encounter-enums.schema";
import type {
	DiagnosticOrderItemDto,
	EncounterClinicalAmendmentItemDto,
	EncounterClinicalNoteDto,
	EncounterCloseReadinessDto,
	EncounterDiagnosisItemDto,
	EncounterInClinicMedicationDto,
	EncounterLinkedServiceChargeDto,
	EncounterListItemDto,
	EncounterMedicalDocumentDto,
	EncounterPrescriptionDto,
	EncounterSurgeryRecordDto,
	EncounterTabBadgeCountsDto,
	EncounterTreatmentConsentDto,
	EncounterVetSummaryDto,
	EncounterVitalSignItemDto,
	EncounterWeightSummaryDto,
} from "#/shared/schemas/encounters/encounter-responses.schema";
import type { PetDemographicsDto } from "#/shared/schemas/pets/pet-responses.schema";

export interface SeedDiagnosticCatalogDefinition {
	readonly diagnosticCatalogId: number;
	readonly diagnosticCode: string;
	readonly diagnosticName: string;
	readonly diagnosticType: DiagnosticTypeDto;
	readonly executionMode: DiagnosticExecutionModeDto;
	readonly serviceCatalogId: number;
	readonly referenceRangeNote: string | null;
	readonly status: DiagnosticCatalogStatusDto;
}

export const SEED_DIAGNOSTIC_CATALOG_DEFINITIONS: readonly SeedDiagnosticCatalogDefinition[] =
	[
		{
			diagnosticCatalogId: 1,
			diagnosticCode: "DIA-CBC-01",
			diagnosticName: "ตรวจความสมบูรณ์ของเม็ดเลือด (CBC)",
			diagnosticType: "HEMATOLOGY",
			executionMode: "IN_HOUSE",
			serviceCatalogId: 25,
			referenceRangeNote: "ประเมินเม็ดเลือดแดง เม็ดเลือดขาว และเกล็ดเลือด",
			status: "ACTIVE",
		},
		{
			diagnosticCatalogId: 2,
			diagnosticCode: "DIA-CHEM-01",
			diagnosticName: "ตรวจค่าเคมีตับ ไต และอิเล็กโทรไลต์",
			diagnosticType: "BLOOD_CHEMISTRY",
			executionMode: "IN_HOUSE",
			serviceCatalogId: 26,
			referenceRangeNote: "ประเมินค่าไต BUN/Creatinine, ตับ ALT/ALP และเกลือแร่",
			status: "ACTIVE",
		},
		{
			diagnosticCatalogId: 3,
			diagnosticCode: "DIA-PREAN-01",
			diagnosticName: "ตรวจเลือดก่อนวางยาสลบ",
			diagnosticType: "BLOOD_CHEMISTRY",
			executionMode: "IN_HOUSE",
			serviceCatalogId: 20,
			referenceRangeNote: "ชุดตรวจคัดกรองค่าตับ ไต และเม็ดเลือดเบื้องต้นก่อนทำหัตถการ",
			status: "ACTIVE",
		},
		{
			diagnosticCatalogId: 4,
			diagnosticCode: "DIA-UA-01",
			diagnosticName: "ตรวจวิเคราะห์ปัสสาวะและตะกอน",
			diagnosticType: "URINALYSIS",
			executionMode: "IN_HOUSE",
			serviceCatalogId: 27,
			referenceRangeNote: "ตรวจความถ่วงจำเพาะ ค่ากรด-ด่าง โปรตีน และผลึกตะกอน",
			status: "ACTIVE",
		},
		{
			diagnosticCatalogId: 5,
			diagnosticCode: "DIA-FEC-01",
			diagnosticName: "ตรวจอุจจาระและปรสิตทางเดินอาหาร",
			diagnosticType: "FECAL",
			executionMode: "IN_HOUSE",
			serviceCatalogId: 28,
			referenceRangeNote: "ตรวจหาไข่พยาธิ โปรโตซัว และเชื้อแบคทีเรียในทางเดินอาหาร",
			status: "ACTIVE",
		},
		{
			diagnosticCatalogId: 6,
			diagnosticCode: "DIA-CYT-01",
			diagnosticName: "ตรวจเซลล์วิทยาผิวหนังและขูดตรวจไร",
			diagnosticType: "CYTOLOGY_SKIN",
			executionMode: "IN_HOUSE",
			serviceCatalogId: 32,
			referenceRangeNote: "ประเมินยีสต์ แบคทีเรีย และปรสิตผิวหนังภายใต้กล้องจุลทรรศน์",
			status: "ACTIVE",
		},
		{
			diagnosticCatalogId: 7,
			diagnosticCode: "DIA-KIT-01",
			diagnosticName: "ชุดตรวจคัดกรองโรคติดเชื้อ (ชุดตรวจเร็ว)",
			diagnosticType: "TEST_KIT",
			executionMode: "IN_HOUSE",
			serviceCatalogId: 29,
			referenceRangeNote: "คัดกรองแอนติเจนหรือแอนติบอดีโรคติดเชื้อที่สำคัญ",
			status: "ACTIVE",
		},
		{
			diagnosticCatalogId: 8,
			diagnosticCode: "DIA-XR-01",
			diagnosticName: "ถ่ายภาพรังสีเอกซเรย์ (X-Ray)",
			diagnosticType: "XRAY",
			executionMode: "IN_HOUSE",
			serviceCatalogId: 21,
			referenceRangeNote: "ถ่ายภาพรังสีช่องอก ช่องท้อง หรือกระดูกและข้อ",
			status: "ACTIVE",
		},
		{
			diagnosticCatalogId: 9,
			diagnosticCode: "DIA-US-01",
			diagnosticName: "ตรวจอัลตราซาวนด์ช่องท้อง",
			diagnosticType: "ULTRASOUND",
			executionMode: "IN_HOUSE",
			serviceCatalogId: 30,
			referenceRangeNote: "ประเมินอวัยวะภายในช่องท้อง ไต ตับ และกระเพาะปัสสาวะ",
			status: "ACTIVE",
		},
		{
			diagnosticCatalogId: 10,
			diagnosticCode: "DIA-EXT-CUL",
			diagnosticName: "ส่งตรวจเพาะเชื้อแบคทีเรียและความไวต่อยา",
			diagnosticType: "OTHER",
			executionMode: "OUTSOURCED",
			serviceCatalogId: 31,
			referenceRangeNote: "รอผลเพาะเชื้อจากห้องปฏิบัติการภายนอกประมาณ 3–5 วันทำการ",
			status: "ACTIVE",
		},
		{
			diagnosticCatalogId: 11,
			diagnosticCode: "DIA-EXT-T4",
			diagnosticName: "ส่งตรวจฮอร์โมนและค่าเฉพาะทาง (นอกคลินิก)",
			diagnosticType: "BLOOD_CHEMISTRY",
			executionMode: "OUTSOURCED",
			serviceCatalogId: 33,
			referenceRangeNote: "ส่งตรวจวิเคราะห์ระดับฮอร์โมนที่ห้องปฏิบัติการอ้างอิงภายนอก",
			status: "ACTIVE",
		},
	];

export const SEED_ENCOUNTER_VETS: readonly EncounterVetSummaryDto[] = [
	{
		veterinarianId: SEED_OWNER_EMPLOYEE.employeeId,
		fullName: SEED_OWNER_EMPLOYEE.fullName,
		shortName: SEED_OWNER_EMPLOYEE.shortName,
	},
];

export interface EncounterDetailSeedExtension {
	readonly initialAllergyHistory: string | null;
	readonly initialMedicalHistory: string | null;
	readonly safetyReviewedAt: string | null;
	readonly safetyReviewedByName: string | null;
	readonly dischargeInstructions: string | null;
	readonly weightSummary: EncounterWeightSummaryDto;
	readonly tabCounts: EncounterTabBadgeCountsDto;
	readonly closeReadiness: EncounterCloseReadinessDto;
}

export interface EncountersMockSeedData {
	readonly referenceTodayIso: string;
	readonly encounters: readonly EncounterListItemDto[];
	readonly medicalDocuments: readonly EncounterMedicalDocumentDto[];
	readonly detailExtensionsByEncounterId: Readonly<
		Record<number, EncounterDetailSeedExtension>
	>;
	readonly vitalSignsByEncounterId: Readonly<
		Record<number, readonly EncounterVitalSignItemDto[]>
	>;
	readonly clinicalNotesByEncounterId: Readonly<
		Record<number, EncounterClinicalNoteDto>
	>;
	readonly diagnosesByEncounterId: Readonly<
		Record<number, readonly EncounterDiagnosisItemDto[]>
	>;
	readonly amendmentsByEncounterId: Readonly<
		Record<number, readonly EncounterClinicalAmendmentItemDto[]>
	>;
	readonly clinicServiceChargesByEncounterId: Readonly<
		Record<number, readonly EncounterLinkedServiceChargeDto[]>
	>;
	readonly inClinicMedicationsByEncounterId: Readonly<
		Record<number, readonly EncounterInClinicMedicationDto[]>
	>;
	readonly prescriptionsByEncounterId: Readonly<
		Record<number, readonly EncounterPrescriptionDto[]>
	>;
	readonly diagnosticOrdersByEncounterId: Readonly<
		Record<number, readonly DiagnosticOrderItemDto[]>
	>;
	readonly treatmentConsentsByEncounterId: Readonly<
		Record<number, readonly EncounterTreatmentConsentDto[]>
	>;
	readonly surgeryRecordsByEncounterId: Readonly<
		Record<number, readonly EncounterSurgeryRecordDto[]>
	>;
}

export const SEED_SYNTHETIC_PET_DEMOGRAPHICS_BY_PET_ID: Readonly<
	Record<number, PetDemographicsDto>
> = {
	9141: {
		sex: "MALE",
		reproductiveStatus: "INTACT",
		ageLabel: "4 ปี",
		dateOfBirth: "2022-12-20",
		birthDateIsEstimated: true,
		color: "น้ำตาลเข้ม",
		initialWeightKg: 4.4,
		temperament: "NEEDS_MUZZLE",
		microchipNumber: null,
	},
	9105: {
		sex: "MALE",
		reproductiveStatus: "INTACT",
		ageLabel: "4 ปี 8 เดือน",
		dateOfBirth: "2022-04-10",
		birthDateIsEstimated: false,
		color: "น้ำตาล",
		initialWeightKg: 14.5,
		temperament: "NERVOUS",
		microchipNumber: null,
	},
	9106: {
		sex: "MALE",
		reproductiveStatus: "NEUTERED",
		ageLabel: "4 ปี 2 เดือน",
		dateOfBirth: "2022-10-01",
		birthDateIsEstimated: false,
		color: "ขาวลายสลิด",
		initialWeightKg: 4.9,
		temperament: "AGGRESSIVE",
		microchipNumber: null,
	},
	9107: {
		sex: "FEMALE",
		reproductiveStatus: "UNKNOWN",
		ageLabel: "1 ปี 1 เดือน",
		dateOfBirth: "2025-11-20",
		birthDateIsEstimated: false,
		color: "ส้ม-เหลือง",
		initialWeightKg: 0.12,
		temperament: "DOCILE",
		microchipNumber: null,
	},
	9150: {
		sex: "FEMALE",
		reproductiveStatus: "INTACT",
		ageLabel: "1 ปี 6 เดือน",
		dateOfBirth: "2025-06-15",
		birthDateIsEstimated: false,
		color: "ขาวครีม",
		initialWeightKg: 3.4,
		temperament: "DOCILE",
		microchipNumber: null,
	},
	9151: {
		sex: "MALE",
		reproductiveStatus: "NEUTERED",
		ageLabel: "7 ปี 3 เดือน",
		dateOfBirth: "2019-09-12",
		birthDateIsEstimated: false,
		color: "ขาว-น้ำตาล",
		initialWeightKg: 11.2,
		temperament: "NERVOUS",
		microchipNumber: "900118000554321",
	},
	9152: {
		sex: "MALE",
		reproductiveStatus: "NEUTERED",
		ageLabel: "3 ปี",
		dateOfBirth: "2023-12-01",
		birthDateIsEstimated: false,
		color: "ขาวล้วน",
		initialWeightKg: 8.6,
		temperament: "DOCILE",
		microchipNumber: null,
	},
	9153: {
		sex: "FEMALE",
		reproductiveStatus: "NEUTERED",
		ageLabel: "2 ปี 2 เดือน",
		dateOfBirth: "2024-10-10",
		birthDateIsEstimated: false,
		color: "สามสี",
		initialWeightKg: 3.9,
		temperament: "DOCILE",
		microchipNumber: null,
	},
};

const LEGACY_PET_ID_TO_REAL_PET_ID: Readonly<Record<number, number>> = {
	9141: 176, // เฉาก๊วย (Direct Emergency)
	9105: 178, // โอติส (Q-002)
	9106: 192, // ลัคกี้ (Q-003)
	9107: 194, // ลูฟี่ (Q-004)
	9150: 183, // โมจิ
	9151: 187, // ไมโล (สุนัข)
	9152: 185, // โคโค่ (matches followUp #2, #8)
	9153: 184, // เรียม (matches followUp #7)
	9154: 186, // โอริโอ้
	9155: 188, // ไข่เจียว
	9156: 193, // เล่าปี่ (matches followUp #5)
	9157: 182, // โซเฟีย (matches followUp #1)
	9158: 189, // ตาหวาน (matches followUp #6)
	9159: 190, // เศรษฐี (matches followUp #3)
	9160: 191, // ซานตี้
	9161: 177, // ไมโล (แมว, matches followUp #4)
	9162: 180, // โอเล่
	9163: 179, // มะลิ
	9164: 481, // ไทเกอร์
	9165: 187, // ไมโล (สุนัข, matches followUp #9)
	9166: 481, // ไทเกอร์
};

function mapEncounterSeedPetId(petId: number): number {
	return LEGACY_PET_ID_TO_REAL_PET_ID[petId] ?? petId;
}

function remapRecordValues<T>(
	record: Readonly<Record<number, readonly T[]>>,
	mapper: (item: T) => T,
): Record<number, T[]> {
	const result: Record<number, T[]> = {};
	for (const [key, list] of Object.entries(record)) {
		result[Number(key)] = list.map(mapper);
	}
	return result;
}

function remapEncountersSeedToRealParties(
	seed: EncountersMockSeedData,
): EncountersMockSeedData {
	const encounterOwnerPetById = new Map<
		number,
		{ petId: number; ownerId: number; ownerName: string }
	>();

	const encounters = seed.encounters.map((enc) => {
		const realPetId = LEGACY_PET_ID_TO_REAL_PET_ID[enc.petId];
		if (!realPetId) return enc;
		const party = getRealSeedParty(realPetId);
		encounterOwnerPetById.set(enc.encounterId, {
			petId: party.petId,
			ownerId: party.ownerId,
			ownerName: party.ownerName,
		});
		return {
			...enc,
			petId: party.petId,
			petCode: party.petCode,
			petName: party.petName,
			speciesName: party.speciesName,
			speciesGroup: party.speciesGroup,
			breedName: party.breedName,
			petStatus: party.petStatus,
			ownerId: party.ownerId,
			ownerCode: party.ownerCode,
			ownerName: party.ownerName,
			ownerPhone: party.ownerPhone,
			ownerIsJuristic: party.ownerIsJuristic,
		};
	});

	return {
		...seed,
		encounters,
		medicalDocuments: seed.medicalDocuments.map((doc) => ({
			...doc,
			petId: mapEncounterSeedPetId(doc.petId),
		})),
		vitalSignsByEncounterId: remapRecordValues(
			seed.vitalSignsByEncounterId,
			(item) => ({ ...item, petId: mapEncounterSeedPetId(item.petId) }),
		),
		inClinicMedicationsByEncounterId: remapRecordValues(
			seed.inClinicMedicationsByEncounterId,
			(item) => ({ ...item, petId: mapEncounterSeedPetId(item.petId) }),
		),
		prescriptionsByEncounterId: remapRecordValues(
			seed.prescriptionsByEncounterId,
			(item) => ({ ...item, petId: mapEncounterSeedPetId(item.petId) }),
		),
		diagnosticOrdersByEncounterId: remapRecordValues(
			seed.diagnosticOrdersByEncounterId,
			(item) => ({ ...item, petId: mapEncounterSeedPetId(item.petId) }),
		),
		treatmentConsentsByEncounterId: remapRecordValues(
			seed.treatmentConsentsByEncounterId,
			(item) => {
				const mapped = encounterOwnerPetById.get(item.encounterId);
				if (!mapped) {
					return { ...item, petId: mapEncounterSeedPetId(item.petId) };
				}
				return {
					...item,
					petId: mapped.petId,
					ownerId: mapped.ownerId,
					signedByName: mapped.ownerName,
				};
			},
		),
		surgeryRecordsByEncounterId: remapRecordValues(
			seed.surgeryRecordsByEncounterId,
			(item) => ({ ...item, petId: mapEncounterSeedPetId(item.petId) }),
		),
	};
}

export function createInitialEncountersSeed(
	todayIso = getTodayBangkokIsoDate(),
): EncountersMockSeedData {
	const yesterdayIso = addDaysToIsoDate(todayIso, -1);
	const twoDaysAgoIso = addDaysToIsoDate(todayIso, -2);
	const threeDaysAgoIso = addDaysToIsoDate(todayIso, -3);
	const vetId = SEED_OWNER_EMPLOYEE.employeeId;
	const vetName = SEED_OWNER_EMPLOYEE.fullName;
	const assistantId = SEED_ASSISTANT_MINT_EMPLOYEE.employeeId;
	const assistantName = SEED_ASSISTANT_MINT_EMPLOYEE.fullName;

	const q2StartedAt = buildBangkokIsoDateTime(todayIso, 9 * 60 + 32);
	const q3StartedAt = buildBangkokIsoDateTime(todayIso, 9 * 60 + 5);
	const q4StartedAt = buildBangkokIsoDateTime(todayIso, 8 * 60 + 20);
	const q4CompletedAt = buildBangkokIsoDateTime(todayIso, 8 * 60 + 48);

	const encounters: EncounterListItemDto[] = [
		// #1: IN_PROGRESS #1 (Direct Emergency — no queue entry, pinned first)
		{
			encounterId: 1,
			encounterNumber: "ENC-202612-EM0014",
			queueEntryId: null,
			queueDate: null,
			queueNumber: null,
			queueSequenceNumber: null,
			appointmentId: null,
			petId: 9141,
			petCode: "PET-202612-EM0041",
			petName: "เฉาก๊วย",
			speciesName: "สุนัข",
			speciesGroup: "CANINE",
			breedName: "พุดเดิ้ลทอย",
			petStatus: "ACTIVE",
			ownerId: 9041,
			ownerCode: "OWN-202612-EM0041",
			ownerName: "นายเอก ภานุวัฒน์",
			ownerPhone: "0893214567",
			ownerIsJuristic: false,
			registrationCompleteness: "EMERGENCY_MINIMAL",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "EMERGENCY",
			isEmergency: true,
			chiefComplaint: "หอบหายใจเร็ว ซึม อ่อนแรงฉับพลันหลังโดนผึ้งต่อย",
			allergyAssessmentStatus: "HAS_ALLERGIES",
			conditionAssessmentStatus: "NO_KNOWN_CONDITIONS",
			encounterStatus: "IN_PROGRESS",
			startedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 48),
			closedAt: null,
			closedByName: null,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 48),
		},
		// #2: IN_PROGRESS #2 (Queue Emergency — synced with Q-002)
		{
			encounterId: 2,
			encounterNumber: "ENC-202612-WK0002",
			queueEntryId: 2,
			queueDate: todayIso,
			queueNumber: "Q-002",
			queueSequenceNumber: 2,
			appointmentId: null,
			petId: 9105,
			petCode: "PET-202612-WK0005",
			petName: "เจ้าโชค",
			speciesName: "สุนัข",
			speciesGroup: "CANINE",
			breedName: "ไทยหลังอาน",
			petStatus: "ACTIVE",
			ownerId: 9005,
			ownerCode: "OWN-202612-WK0005",
			ownerName: "นายวิชัย สุขสวัสดิ์",
			ownerPhone: "0851112233",
			ownerIsJuristic: false,
			registrationCompleteness: "COMPLETE",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "EMERGENCY",
			isEmergency: true,
			chiefComplaint: "ถูกรถเฉี่ยว มีแผลถลอกและหายใจเร็ว",
			allergyAssessmentStatus: "NO_KNOWN_ALLERGIES",
			conditionAssessmentStatus: "NO_KNOWN_CONDITIONS",
			encounterStatus: "IN_PROGRESS",
			startedAt: q2StartedAt,
			closedAt: null,
			closedByName: null,
			cancellationReason: null,
			updatedAt: q2StartedAt,
		},
		// #3: WAITING_RESULTS #1 (Synced with Q-003)
		{
			encounterId: 3,
			encounterNumber: "ENC-202612-WK0003",
			queueEntryId: 3,
			queueDate: todayIso,
			queueNumber: "Q-003",
			queueSequenceNumber: 3,
			appointmentId: null,
			petId: 9106,
			petCode: "PET-202612-WK0006",
			petName: "ลัคกี้",
			speciesName: "แมว",
			speciesGroup: "FELINE",
			breedName: "สก็อตติช โฟลด์",
			petStatus: "ACTIVE",
			ownerId: 9006,
			ownerCode: "OWN-202612-WK0006",
			ownerName: "นางสาวแพรวพรรณ ชัยวัฒน์",
			ownerPhone: "0849998877",
			ownerIsJuristic: false,
			registrationCompleteness: "COMPLETE",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "GENERAL_CONSULTATION",
			isEmergency: false,
			chiefComplaint: "อาเจียน 3 ครั้งและซึมไม่ทานอาหารตั้งแต่เมื่อคืน",
			allergyAssessmentStatus: "NO_KNOWN_ALLERGIES",
			conditionAssessmentStatus: "HAS_CONDITIONS",
			encounterStatus: "WAITING_RESULTS",
			startedAt: q3StartedAt,
			closedAt: null,
			closedByName: null,
			cancellationReason: null,
			updatedAt: q3StartedAt,
		},
		// #4: CLOSED TODAY #1 (Synced with Q-004)
		{
			encounterId: 4,
			encounterNumber: "ENC-202612-WK0004",
			queueEntryId: 4,
			queueDate: todayIso,
			queueNumber: "Q-004",
			queueSequenceNumber: 4,
			appointmentId: null,
			petId: 9107,
			petCode: "PET-202612-WK0007",
			petName: "กีวี่",
			speciesName: "นก",
			speciesGroup: "AVIAN",
			breedName: "ซันคอนัวร์",
			petStatus: "ACTIVE",
			ownerId: 9007,
			ownerCode: "OWN-202612-WK0007",
			ownerName: "นายเอกชัย มงคล",
			ownerPhone: "0873334455",
			ownerIsJuristic: false,
			registrationCompleteness: "COMPLETE",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "HEALTH_CHECK",
			isEmergency: false,
			chiefComplaint: "ตรวจสุขภาพทั่วไปและตัดเล็บ",
			allergyAssessmentStatus: "NO_KNOWN_ALLERGIES",
			conditionAssessmentStatus: "NO_KNOWN_CONDITIONS",
			encounterStatus: "CLOSED",
			startedAt: q4StartedAt,
			closedAt: q4CompletedAt,
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: q4CompletedAt,
		},
		// #5: Historical IN_PROGRESS (decoupled from today's queue board)
		{
			encounterId: 5,
			encounterNumber: "ENC-202612-OP0005",
			queueEntryId: null,
			queueDate: yesterdayIso,
			queueNumber: null,
			queueSequenceNumber: null,
			appointmentId: null,
			petId: 9150,
			petCode: "PET-202612-AA0150",
			petName: "โมจิ",
			speciesName: "แมว",
			speciesGroup: "FELINE",
			breedName: "อเมริกัน ชอร์ตแฮร์",
			petStatus: "ACTIVE",
			ownerId: 9050,
			ownerCode: "OWN-202612-AA0150",
			ownerName: "นางสาวนภัสสร กุลธวัช",
			ownerPhone: "0834445566",
			ownerIsJuristic: false,
			registrationCompleteness: "COMPLETE",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "PRE_SURGERY_EVAL",
			isEmergency: false,
			chiefComplaint: "ประเมินร่างกายและผลเลือดก่อนนัดทำหมันเพศเมีย",
			allergyAssessmentStatus: "NO_KNOWN_ALLERGIES",
			conditionAssessmentStatus: "NO_KNOWN_CONDITIONS",
			encounterStatus: "IN_PROGRESS",
			startedAt: buildBangkokIsoDateTime(yesterdayIso, 16 * 60 + 10),
			closedAt: null,
			closedByName: null,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(yesterdayIso, 16 * 60 + 10),
		},
		// #6: Historical WAITING_RESULTS (decoupled from today's queue board)
		{
			encounterId: 6,
			encounterNumber: "ENC-202612-OP0006",
			queueEntryId: null,
			queueDate: yesterdayIso,
			queueNumber: null,
			queueSequenceNumber: null,
			appointmentId: null,
			petId: 9151,
			petCode: "PET-202612-AA0151",
			petName: "สมชาย",
			speciesName: "สุนัข",
			speciesGroup: "CANINE",
			breedName: "คอร์กี้",
			petStatus: "ACTIVE",
			ownerId: 9051,
			ownerCode: "OWN-202612-AA0151",
			ownerName: "นายธีรภัทร พงษ์พิทักษ์",
			ownerPhone: "0862223344",
			ownerIsJuristic: false,
			registrationCompleteness: "COMPLETE",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "DENTAL",
			isEmergency: false,
			chiefComplaint: "มีกลิ่นปากแรงและเหงือกบวมแดงบริเวณกรามบนขวา",
			allergyAssessmentStatus: "UNASSESSED",
			conditionAssessmentStatus: "HAS_CONDITIONS",
			encounterStatus: "WAITING_RESULTS",
			startedAt: buildBangkokIsoDateTime(yesterdayIso, 15 * 60 + 25),
			closedAt: null,
			closedByName: null,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(yesterdayIso, 15 * 60 + 25),
		},
		// #7: Historical READY_FOR_DISCHARGE (decoupled from today's queue board)
		{
			encounterId: 7,
			encounterNumber: "ENC-202612-OP0007",
			queueEntryId: null,
			queueDate: yesterdayIso,
			queueNumber: null,
			queueSequenceNumber: null,
			appointmentId: null,
			petId: 9152,
			petCode: "PET-202612-AA0152",
			petName: "คอปเตอร์",
			speciesName: "สุนัข",
			speciesGroup: "CANINE",
			breedName: "เฟรนช์ บูลด็อก",
			petStatus: "ACTIVE",
			ownerId: 9052,
			ownerCode: "OWN-202612-AA0152",
			ownerName: "นางรุ่งนภา เจริญสุข",
			ownerPhone: "0818889900",
			ownerIsJuristic: false,
			registrationCompleteness: "COMPLETE",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "SURGERY_PROCEDURE",
			isEmergency: false,
			chiefComplaint: "ผ่าตัดเปิดฝีและล้างแผลบริเวณสะโพกซ้าย (Day Surgery)",
			allergyAssessmentStatus: "NO_KNOWN_ALLERGIES",
			conditionAssessmentStatus: "NO_KNOWN_CONDITIONS",
			encounterStatus: "READY_FOR_DISCHARGE",
			startedAt: buildBangkokIsoDateTime(yesterdayIso, 13 * 60 + 55),
			closedAt: null,
			closedByName: null,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(yesterdayIso, 14 * 60 + 50),
		},
		// #8: Historical CLOSED #1
		{
			encounterId: 8,
			encounterNumber: "ENC-202612-OP0008",
			queueEntryId: null,
			queueDate: yesterdayIso,
			queueNumber: null,
			queueSequenceNumber: null,
			appointmentId: null,
			petId: 9153,
			petCode: "PET-202612-AA0153",
			petName: "ซูชิ",
			speciesName: "แมว",
			speciesGroup: "FELINE",
			breedName: "มันช์กิ้น",
			petStatus: "ACTIVE",
			ownerId: 9053,
			ownerCode: "OWN-202612-AA0153",
			ownerName: "นางสาวชลธิชา อัครเดช",
			ownerPhone: "0923456789",
			ownerIsJuristic: false,
			registrationCompleteness: "COMPLETE",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "VACCINATION",
			isEmergency: false,
			chiefComplaint: "รับวัคซีนรวมแมว + พิษสุนัขบ้าประจำปี",
			allergyAssessmentStatus: "NO_KNOWN_ALLERGIES",
			conditionAssessmentStatus: "NO_KNOWN_CONDITIONS",
			encounterStatus: "CLOSED",
			startedAt: buildBangkokIsoDateTime(yesterdayIso, 11 * 60 + 30),
			closedAt: buildBangkokIsoDateTime(yesterdayIso, 11 * 60 + 50),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(yesterdayIso, 11 * 60 + 50),
		},
		// #9: Historical CLOSED #2
		{
			encounterId: 9,
			encounterNumber: "ENC-202612-OP0009",
			queueEntryId: null,
			queueDate: yesterdayIso,
			queueNumber: null,
			queueSequenceNumber: null,
			appointmentId: null,
			petId: 9154,
			petCode: "PET-202612-AA0154",
			petName: "บิ๊กไบค์",
			speciesName: "สุนัข",
			speciesGroup: "CANINE",
			breedName: "ไซบีเรียน ฮัสกี้",
			petStatus: "ACTIVE",
			ownerId: 9054,
			ownerCode: "OWN-202612-AA0154",
			ownerName: "นายกิตติพงษ์ ศรีวิชัย",
			ownerPhone: "0891112244",
			ownerIsJuristic: false,
			registrationCompleteness: "COMPLETE",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "FOLLOW_UP",
			isEmergency: false,
			chiefComplaint: "ติดตามอาการผิวหนังอักเสบหลังครบคอร์สยาปฏิชีวนะ 14 วัน",
			allergyAssessmentStatus: "HAS_ALLERGIES",
			conditionAssessmentStatus: "NO_KNOWN_CONDITIONS",
			encounterStatus: "CLOSED",
			startedAt: buildBangkokIsoDateTime(yesterdayIso, 10 * 60 + 15),
			closedAt: buildBangkokIsoDateTime(yesterdayIso, 10 * 60 + 35),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(yesterdayIso, 10 * 60 + 35),
		},
		// #10: Historical CLOSED #3
		{
			encounterId: 10,
			encounterNumber: "ENC-202612-OP0010",
			queueEntryId: null,
			queueDate: twoDaysAgoIso,
			queueNumber: null,
			queueSequenceNumber: null,
			appointmentId: null,
			petId: 9155,
			petCode: "PET-202612-AA0155",
			petName: "มิลค์เชค",
			speciesName: "กระต่าย",
			speciesGroup: "RABBIT",
			breedName: "เนเธอร์แลนด์ ดวอร์ฟ",
			petStatus: "ACTIVE",
			ownerId: 9055,
			ownerCode: "OWN-202612-AA0155",
			ownerName: "นางสาวพิมลวรรณ จันทร์ดี",
			ownerPhone: "0845556677",
			ownerIsJuristic: false,
			registrationCompleteness: "COMPLETE",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "GENERAL_CONSULTATION",
			isEmergency: false,
			chiefComplaint: "กินหญ้าลดลง อึเม็ดเล็กลงตั้งแต่เย็นวาน",
			allergyAssessmentStatus: "NO_KNOWN_ALLERGIES",
			conditionAssessmentStatus: "NO_KNOWN_CONDITIONS",
			encounterStatus: "CLOSED",
			startedAt: buildBangkokIsoDateTime(twoDaysAgoIso, 16 * 60 + 10),
			closedAt: buildBangkokIsoDateTime(twoDaysAgoIso, 16 * 60 + 42),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(twoDaysAgoIso, 16 * 60 + 42),
		},
		// #11: Historical CLOSED #4
		{
			encounterId: 11,
			encounterNumber: "ENC-202612-OP0011",
			queueEntryId: null,
			queueDate: twoDaysAgoIso,
			queueNumber: null,
			queueSequenceNumber: null,
			appointmentId: null,
			petId: 9156,
			petCode: "PET-202612-AA0156",
			petName: "ข้าวปั้น",
			speciesName: "สุนัข",
			speciesGroup: "CANINE",
			breedName: "ชิบะ อินุ",
			petStatus: "ACTIVE",
			ownerId: 9056,
			ownerCode: "OWN-202612-AA0156",
			ownerName: "นายวรุตม์ บุญมา",
			ownerPhone: "0814567891",
			ownerIsJuristic: false,
			registrationCompleteness: "COMPLETE",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "VACCINATION",
			isEmergency: false,
			chiefComplaint: "ฉีดวัคซีนเข็มกระตุ้นรวม 5 โรค + ถ่ายพยาธิ",
			allergyAssessmentStatus: "NO_KNOWN_ALLERGIES",
			conditionAssessmentStatus: "NO_KNOWN_CONDITIONS",
			encounterStatus: "CLOSED",
			startedAt: buildBangkokIsoDateTime(twoDaysAgoIso, 15 * 60 + 5),
			closedAt: buildBangkokIsoDateTime(twoDaysAgoIso, 15 * 60 + 25),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(twoDaysAgoIso, 15 * 60 + 25),
		},
		// #12: Historical CLOSED #5
		{
			encounterId: 12,
			encounterNumber: "ENC-202612-OP0012",
			queueEntryId: null,
			queueDate: twoDaysAgoIso,
			queueNumber: null,
			queueSequenceNumber: null,
			appointmentId: null,
			petId: 9157,
			petCode: "PET-202612-AA0157",
			petName: "มัฟฟิน",
			speciesName: "แฮมสเตอร์",
			speciesGroup: "HAMSTER",
			breedName: "วินเทอร์ไวท์",
			petStatus: "ACTIVE",
			ownerId: 9057,
			ownerCode: "OWN-202612-AA0157",
			ownerName: "เด็กหญิงกัญญาวีร์ สุขเจริญ",
			ownerPhone: "0941234567",
			ownerIsJuristic: false,
			registrationCompleteness: "COMPLETE",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "OTHER",
			isEmergency: false,
			chiefComplaint: "ส่องกล้องตรวจไรขี้เรื้อนและตัดฟันหน้ายาว",
			allergyAssessmentStatus: "NO_KNOWN_ALLERGIES",
			conditionAssessmentStatus: "NO_KNOWN_CONDITIONS",
			encounterStatus: "CLOSED",
			startedAt: buildBangkokIsoDateTime(twoDaysAgoIso, 14 * 60 + 55),
			closedAt: buildBangkokIsoDateTime(twoDaysAgoIso, 15 * 60 + 18),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(twoDaysAgoIso, 15 * 60 + 18),
		},
		// #13: Historical CLOSED #6
		{
			encounterId: 13,
			encounterNumber: "ENC-202612-OP0013",
			queueEntryId: null,
			queueDate: twoDaysAgoIso,
			queueNumber: null,
			queueSequenceNumber: null,
			appointmentId: null,
			petId: 9158,
			petCode: "PET-202612-AA0158",
			petName: "ทองหยอด",
			speciesName: "แมว",
			speciesGroup: "FELINE",
			breedName: "ขาวมณี",
			petStatus: "ACTIVE",
			ownerId: 9058,
			ownerCode: "OWN-202612-AA0158",
			ownerName: "นายสมภพ รัตนวงศ์",
			ownerPhone: "0857891234",
			ownerIsJuristic: false,
			registrationCompleteness: "COMPLETE",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "HEALTH_CHECK",
			isEmergency: false,
			chiefComplaint: "ตรวจสุขภาพประจำปีและอัลตราซาวด์กระเพาะปัสสาวะ",
			allergyAssessmentStatus: "NO_KNOWN_ALLERGIES",
			conditionAssessmentStatus: "HAS_CONDITIONS",
			encounterStatus: "CLOSED",
			startedAt: buildBangkokIsoDateTime(twoDaysAgoIso, 13 * 60 + 50),
			closedAt: buildBangkokIsoDateTime(twoDaysAgoIso, 14 * 60 + 22),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(twoDaysAgoIso, 14 * 60 + 22),
		},
		// #14: Historical CLOSED #7
		{
			encounterId: 14,
			encounterNumber: "ENC-202612-OP0014",
			queueEntryId: null,
			queueDate: twoDaysAgoIso,
			queueNumber: null,
			queueSequenceNumber: null,
			appointmentId: null,
			petId: 9159,
			petCode: "PET-202612-AA0159",
			petName: "โกโก้",
			speciesName: "สุนัข",
			speciesGroup: "CANINE",
			breedName: "ลาบราดอร์ รีทรีฟเวอร์",
			petStatus: "ACTIVE",
			ownerId: 9059,
			ownerCode: "OWN-202612-AA0159",
			ownerName: "บริษัท รักษาความปลอดภัย เอสเค จำกัด",
			ownerPhone: "029876543",
			ownerIsJuristic: true,
			registrationCompleteness: "COMPLETE",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "FOLLOW_UP",
			isEmergency: false,
			chiefComplaint: "ตัดไหมแผลผ่าตัดช่องท้องหลังครบ 10 วัน",
			allergyAssessmentStatus: "NO_KNOWN_ALLERGIES",
			conditionAssessmentStatus: "NO_KNOWN_CONDITIONS",
			encounterStatus: "CLOSED",
			startedAt: buildBangkokIsoDateTime(twoDaysAgoIso, 11 * 60 + 45),
			closedAt: buildBangkokIsoDateTime(twoDaysAgoIso, 12 * 60 + 5),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(twoDaysAgoIso, 12 * 60 + 5),
		},
		// #15: Historical CLOSED #8
		{
			encounterId: 15,
			encounterNumber: "ENC-202612-OP0015",
			queueEntryId: null,
			queueDate: threeDaysAgoIso,
			queueNumber: null,
			queueSequenceNumber: null,
			appointmentId: null,
			petId: 9160,
			petCode: "PET-202612-AA0160",
			petName: "โอริโอ้",
			speciesName: "แมว",
			speciesGroup: "FELINE",
			breedName: "วิเชียรมาศ",
			petStatus: "ACTIVE",
			ownerId: 9060,
			ownerCode: "OWN-202612-AA0160",
			ownerName: "นางสาวณัฐฐา ศรีทอง",
			ownerPhone: "0869871122",
			ownerIsJuristic: false,
			registrationCompleteness: "COMPLETE",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "GENERAL_CONSULTATION",
			isEmergency: false,
			chiefComplaint: "ไอแห้งเป็นพักๆ ช่วงเช้าและตาแฉะ",
			allergyAssessmentStatus: "NO_KNOWN_ALLERGIES",
			conditionAssessmentStatus: "NO_KNOWN_CONDITIONS",
			encounterStatus: "CLOSED",
			startedAt: buildBangkokIsoDateTime(threeDaysAgoIso, 16 * 60 + 40),
			closedAt: buildBangkokIsoDateTime(threeDaysAgoIso, 17 * 60 + 2),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(threeDaysAgoIso, 17 * 60 + 2),
		},
		// #16: Historical CLOSED #9
		{
			encounterId: 16,
			encounterNumber: "ENC-202612-OP0016",
			queueEntryId: null,
			queueDate: threeDaysAgoIso,
			queueNumber: null,
			queueSequenceNumber: null,
			appointmentId: null,
			petId: 9161,
			petCode: "PET-202612-AA0161",
			petName: "เต้าหู้",
			speciesName: "สุนัข",
			speciesGroup: "CANINE",
			breedName: "ชิวาวา",
			petStatus: "ACTIVE",
			ownerId: 9061,
			ownerCode: "OWN-202612-AA0161",
			ownerName: "นายภาคิน อนันต์",
			ownerPhone: "0821119988",
			ownerIsJuristic: false,
			registrationCompleteness: "COMPLETE",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "DENTAL",
			isEmergency: false,
			chiefComplaint: "ขูดหินปูนและถอนฟันน้ำนมค้าง 2 ซี่",
			allergyAssessmentStatus: "NO_KNOWN_ALLERGIES",
			conditionAssessmentStatus: "NO_KNOWN_CONDITIONS",
			encounterStatus: "CLOSED",
			startedAt: buildBangkokIsoDateTime(threeDaysAgoIso, 15 * 60 + 30),
			closedAt: buildBangkokIsoDateTime(threeDaysAgoIso, 16 * 60 + 12),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(threeDaysAgoIso, 16 * 60 + 12),
		},
		// #17: Historical CLOSED #10
		{
			encounterId: 17,
			encounterNumber: "ENC-202612-OP0017",
			queueEntryId: null,
			queueDate: threeDaysAgoIso,
			queueNumber: null,
			queueSequenceNumber: null,
			appointmentId: null,
			petId: 9162,
			petCode: "PET-202612-AA0162",
			petName: "กระดิ่ง",
			speciesName: "เต่า",
			speciesGroup: "TURTLE",
			breedName: "ซูคาต้า",
			petStatus: "ACTIVE",
			ownerId: 9062,
			ownerCode: "OWN-202612-AA0162",
			ownerName: "นายอธิป เกียรติกุล",
			ownerPhone: "0912349876",
			ownerIsJuristic: false,
			registrationCompleteness: "COMPLETE",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "HEALTH_CHECK",
			isEmergency: false,
			chiefComplaint: "ตรวจสุขภาพประจำปีและตรวจแคลเซียมกระดอง",
			allergyAssessmentStatus: "UNASSESSED",
			conditionAssessmentStatus: "UNASSESSED",
			encounterStatus: "CLOSED",
			startedAt: buildBangkokIsoDateTime(threeDaysAgoIso, 14 * 60 + 25),
			closedAt: buildBangkokIsoDateTime(threeDaysAgoIso, 14 * 60 + 50),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(threeDaysAgoIso, 14 * 60 + 50),
		},
		// #18: Historical CLOSED #11
		{
			encounterId: 18,
			encounterNumber: "ENC-202612-OP0018",
			queueEntryId: null,
			queueDate: threeDaysAgoIso,
			queueNumber: null,
			queueSequenceNumber: null,
			appointmentId: null,
			petId: 9163,
			petCode: "PET-202612-AA0163",
			petName: "เปาเปา",
			speciesName: "แมว",
			speciesGroup: "FELINE",
			breedName: "เปอร์เซีย",
			petStatus: "ACTIVE",
			ownerId: 9063,
			ownerCode: "OWN-202612-AA0163",
			ownerName: "นางสาวศิริกานต์ มณีรัตน์",
			ownerPhone: "0876543219",
			ownerIsJuristic: false,
			registrationCompleteness: "COMPLETE",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "VACCINATION",
			isEmergency: false,
			chiefComplaint: "ฉีดวัคซีนเข็มที่ 2 และหยดยาป้องกันพยาธิภายนอก",
			allergyAssessmentStatus: "NO_KNOWN_ALLERGIES",
			conditionAssessmentStatus: "NO_KNOWN_CONDITIONS",
			encounterStatus: "CLOSED",
			startedAt: buildBangkokIsoDateTime(threeDaysAgoIso, 11 * 60 + 15),
			closedAt: buildBangkokIsoDateTime(threeDaysAgoIso, 11 * 60 + 38),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(threeDaysAgoIso, 11 * 60 + 38),
		},
		// #19: Historical CANCELLED
		{
			encounterId: 19,
			encounterNumber: "ENC-202612-CN0019",
			queueEntryId: null,
			queueDate: threeDaysAgoIso,
			queueNumber: null,
			queueSequenceNumber: null,
			appointmentId: null,
			petId: 9164,
			petCode: "PET-202612-AA0164",
			petName: "โซดา",
			speciesName: "สุนัข",
			speciesGroup: "CANINE",
			breedName: "บีเกิ้ล",
			petStatus: "ACTIVE",
			ownerId: 9064,
			ownerCode: "OWN-202612-AA0164",
			ownerName: "นายปวริศ ทองดี",
			ownerPhone: "0890001122",
			ownerIsJuristic: false,
			registrationCompleteness: "COMPLETE",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "PRE_SURGERY_EVAL",
			isEmergency: false,
			chiefComplaint: "นัดตรวจประเมินก่อนผ่าตัดเนื้องอกผิวหนัง",
			allergyAssessmentStatus: "UNASSESSED",
			conditionAssessmentStatus: "UNASSESSED",
			encounterStatus: "CANCELLED",
			startedAt: buildBangkokIsoDateTime(threeDaysAgoIso, 10 * 60 + 10),
			closedAt: buildBangkokIsoDateTime(threeDaysAgoIso, 10 * 60 + 20),
			closedByName: vetName,
			cancellationReason: "เจ้าของสัตว์ขอย้ายไปตรวจโรงพยาบาลใกล้บ้าน",
			updatedAt: buildBangkokIsoDateTime(threeDaysAgoIso, 10 * 60 + 20),
		},
		// #20: CLOSED YESTERDAY #1 (History row, does NOT count in closedTodayCount)
		{
			encounterId: 20,
			encounterNumber: "ENC-202612-HS0020",
			queueEntryId: null,
			queueDate: yesterdayIso,
			queueNumber: null,
			queueSequenceNumber: null,
			appointmentId: null,
			petId: 9165,
			petCode: "PET-202612-AA0165",
			petName: "สิงโต",
			speciesName: "สุนัข",
			speciesGroup: "CANINE",
			breedName: "โกลเด้น รีทรีฟเวอร์",
			petStatus: "ACTIVE",
			ownerId: 9065,
			ownerCode: "OWN-202612-AA0165",
			ownerName: "นายชัยวัฒน์ ประเสริฐ",
			ownerPhone: "0812227788",
			ownerIsJuristic: false,
			registrationCompleteness: "COMPLETE",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "SURGERY_PROCEDURE",
			isEmergency: false,
			chiefComplaint: "ทำหมันสุนัขเพศผู้และเฝ้าระวังหลังฟื้นยาสลบ",
			allergyAssessmentStatus: "NO_KNOWN_ALLERGIES",
			conditionAssessmentStatus: "NO_KNOWN_CONDITIONS",
			encounterStatus: "CLOSED",
			startedAt: buildBangkokIsoDateTime(yesterdayIso, 14 * 60),
			closedAt: buildBangkokIsoDateTime(yesterdayIso, 16 * 60 + 15),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(yesterdayIso, 16 * 60 + 15),
		},
		// #21: CLOSED YESTERDAY #2 (History row, does NOT count in closedTodayCount)
		{
			encounterId: 21,
			encounterNumber: "ENC-202612-HS0021",
			queueEntryId: null,
			queueDate: yesterdayIso,
			queueNumber: null,
			queueSequenceNumber: null,
			appointmentId: null,
			petId: 9166,
			petCode: "PET-202612-AA0166",
			petName: "มินนี่",
			speciesName: "แมว",
			speciesGroup: "FELINE",
			breedName: "ไทย (DSH)",
			petStatus: "ACTIVE",
			ownerId: 9066,
			ownerCode: "OWN-202612-AA0166",
			ownerName: "นางสาวอรทัย สายใจ",
			ownerPhone: "0856667788",
			ownerIsJuristic: false,
			registrationCompleteness: "COMPLETE",
			veterinarianId: vetId,
			veterinarianName: vetName,
			encounterType: "GENERAL_CONSULTATION",
			isEmergency: false,
			chiefComplaint: "ตรวจบาดแผลบริเวณใบหูและฉีดยาลดอักเสบ",
			allergyAssessmentStatus: "NO_KNOWN_ALLERGIES",
			conditionAssessmentStatus: "NO_KNOWN_CONDITIONS",
			encounterStatus: "CLOSED",
			startedAt: buildBangkokIsoDateTime(yesterdayIso, 15 * 60 + 10),
			closedAt: buildBangkokIsoDateTime(yesterdayIso, 15 * 60 + 45),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(yesterdayIso, 15 * 60 + 45),
		},
	];

	const medicalDocuments: EncounterMedicalDocumentDto[] = [
		{
			documentId: 1,
			documentNumber: "MED-202612-HC0001",
			encounterId: 4,
			petId: 9107,
			documentType: "HEALTH_CERTIFICATE",
			title: "ใบรับรองสุขภาพสัตว์เลี้ยง — กีวี่ (ซันคอนัวร์)",
			contentSummary:
				"ผลการตรวจร่างกายทั่วไปปกติ ไม่พบอาการทางเดินหายใจผิดปกติ น้ำหนักตัว 120 กรัม เหมาะสมสำหรับการดูแลตามปกติ",
			referredHospitalName: null,
			issuedById: vetId,
			issuedByVetName: vetName,
			vetLicenseNumberSnapshot: "สพ.ว. 01-1234/2562",
			fileUrl: null,
			issuedAt: q4CompletedAt,
		},
		{
			documentId: 2,
			documentNumber: "MED-202612-DS0002",
			encounterId: 7,
			petId: 9152,
			documentType: "DISCHARGE_SUMMARY",
			title: "สรุปการรักษาและคำแนะนำกลับบ้าน — คอปเตอร์",
			contentSummary:
				"ผ่าตัดเปิดฝีและล้างแผลบริเวณสะโพกซ้ายเรียบร้อย ให้ยาปฏิชีวนะ Amoxicillin-Clavulanate 7 วัน และใส่ปลอกคอกันเลียตลอด 24 ชม.",
			referredHospitalName: null,
			issuedById: vetId,
			issuedByVetName: vetName,
			vetLicenseNumberSnapshot: "สพ.ว. 01-1234/2562",
			fileUrl: null,
			issuedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 50),
		},
		{
			documentId: 3,
			documentNumber: "MED-202612-MR0003",
			encounterId: 2,
			petId: 9105,
			documentType: "MEDICAL_REPORT",
			title: "รายงานบันทึกอาการแรกรับฉุกเฉิน — เจ้าโชค",
			contentSummary:
				"ประเมินสัญญาณชีพแรกรับและตรวจอัลตราซาวด์ช่องท้อง (FAST) ไม่พบภาวะเลือดออกในช่องอก ทำความสะอาดบาดแผลถลอกและเฝ้าระวังต่อเนื่อง",
			referredHospitalName: null,
			issuedById: vetId,
			issuedByVetName: vetName,
			vetLicenseNumberSnapshot: "สพ.ว. 01-1234/2562",
			fileUrl: null,
			issuedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 45),
		},
		{
			documentId: 4,
			documentNumber: "MED-202612-VC0004",
			encounterId: 8,
			petId: 9153,
			documentType: "VACCINATION_CERTIFICATE",
			title: "ใบรับรองการฉีดวัคซีน — ซูชิ (มันช์กิ้น)",
			contentSummary:
				"ได้รับวัคซีนรวมแมว (FVRCP) และวัคซีนพิษสุนัขบ้าประจำปีครบถ้วน นัดกระตุ้นซ้ำในอีก 12 เดือน",
			referredHospitalName: null,
			issuedById: vetId,
			issuedByVetName: vetName,
			vetLicenseNumberSnapshot: "สพ.ว. 01-1234/2562",
			fileUrl: null,
			issuedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 50),
		},
		{
			documentId: 5,
			documentNumber: "MED-202612-RL0005",
			encounterId: 9,
			petId: 9154,
			documentType: "REFERRAL_LETTER",
			title: "ใบส่งตัวตรวจเพิ่มเติมเฉพาะทางผิวหนัง — บิ๊กไบค์",
			contentSummary:
				"สรุปผลการรักษาผิวหนังอักเสบเรื้อรังและการทดสอบภูมิแพ้เบื้องต้น เพื่อส่งปรึกษาสัตวแพทย์เฉพาะทางโรคผิวหนัง",
			referredHospitalName: "โรงพยาบาลสัตว์เฉพาะทางโรคผิวหนัง",
			issuedById: vetId,
			issuedByVetName: vetName,
			vetLicenseNumberSnapshot: "สพ.ว. 01-1234/2562",
			fileUrl: null,
			issuedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 35),
		},
		{
			documentId: 6,
			documentNumber: "MED-202612-DS0006",
			encounterId: 20,
			petId: 9165,
			documentType: "DISCHARGE_SUMMARY",
			title: "คำแนะนำการดูแลหลังทำหมัน — สิงโต",
			contentSummary:
				"งดกระโดดและทำกิจกรรมหนัก 7 วัน ดูแลแผลผ่าตัดให้แห้งสะอาด และกลับมาตรวจแผลในวันที่ 7",
			referredHospitalName: null,
			issuedById: vetId,
			issuedByVetName: vetName,
			vetLicenseNumberSnapshot: "สพ.ว. 01-1234/2562",
			fileUrl: null,
			issuedAt: buildBangkokIsoDateTime(yesterdayIso, 16 * 60 + 15),
		},
	];

	const docCountByEncounterId = new Map<number, number>();
	for (const doc of medicalDocuments) {
		docCountByEncounterId.set(
			doc.encounterId,
			(docCountByEncounterId.get(doc.encounterId) ?? 0) + 1,
		);
	}

	const detailExtensionsByEncounterId: Record<
		number,
		EncounterDetailSeedExtension
	> = {};
	for (const enc of encounters) {
		const isClosed = enc.encounterStatus === "CLOSED";
		const docCount = docCountByEncounterId.get(enc.encounterId) ?? 0;

		if (enc.encounterId === 1) {
			detailExtensionsByEncounterId[enc.encounterId] = {
				initialAllergyHistory:
					"เจ้าของแจ้งว่าเคยมีผื่นลมพิษหลังทานยาแก้ปวด/ยาแก้อักเสบคลินิกเดิม",
				initialMedicalHistory: "ไม่มีประวัติโรคประจำตัว",
				safetyReviewedAt: enc.startedAt,
				safetyReviewedByName: enc.veterinarianName,
				dischargeInstructions: null,
				weightSummary: {
					latestWeightKg: 4.4,
					previousWeightKg: 4.5,
					deltaKg: -0.1,
					latestMeasuredAt: enc.startedAt,
				},
				tabCounts: {
					safetyRiskCount: 2,
					dueVaccineCount: 1,
					activeMedicationCount: 2,
					pendingDiagnosticCount: 1,
					criticalDiagnosticCount: 0,
					activeSurgeryCount: 0,
					followUpCount: 0,
					documentCount: docCount,
					amendmentCount: 0,
				},
				closeReadiness: {
					hasSafetyAssessment: true,
					hasVitals: true,
					hasSoapContent: true,
					hasDiagnosis: true,
					pendingLabCount: 1,
					pendingInHouseLabCount: 1,
					pendingOutsourcedLabCount: 0,
					activeSurgeryCount: 0,
				},
			};
			continue;
		}

		if (enc.encounterId === 2) {
			detailExtensionsByEncounterId[enc.encounterId] = {
				initialAllergyHistory: "ไม่เคยพบอาการแพ้ยาหรือวัคซีน",
				initialMedicalHistory: "ไม่พบโรคประจำตัว",
				safetyReviewedAt: enc.startedAt,
				safetyReviewedByName: enc.veterinarianName,
				dischargeInstructions: null,
				weightSummary: {
					latestWeightKg: 14.5,
					previousWeightKg: 14.2,
					deltaKg: 0.3,
					latestMeasuredAt: enc.startedAt,
				},
				tabCounts: {
					safetyRiskCount: 0,
					dueVaccineCount: 0,
					activeMedicationCount: 1,
					pendingDiagnosticCount: 1,
					criticalDiagnosticCount: 0,
					activeSurgeryCount: 0,
					followUpCount: 0,
					documentCount: docCount,
					amendmentCount: 0,
				},
				closeReadiness: {
					hasSafetyAssessment: true,
					hasVitals: true,
					hasSoapContent: true,
					hasDiagnosis: false,
					pendingLabCount: 1,
					pendingInHouseLabCount: 1,
					pendingOutsourcedLabCount: 0,
					activeSurgeryCount: 0,
				},
			};
			continue;
		}

		if (enc.encounterId === 3) {
			detailExtensionsByEncounterId[enc.encounterId] = {
				initialAllergyHistory: "ไม่เคยแพ้ยา",
				initialMedicalHistory: "โรคไตเรื้อรังระยะที่ 2",
				safetyReviewedAt: enc.startedAt,
				safetyReviewedByName: enc.veterinarianName,
				dischargeInstructions: null,
				weightSummary: {
					latestWeightKg: 4.9,
					previousWeightKg: 5.15,
					deltaKg: -0.25,
					latestMeasuredAt: enc.startedAt,
				},
				tabCounts: {
					safetyRiskCount: 1,
					dueVaccineCount: 0,
					activeMedicationCount: 2,
					pendingDiagnosticCount: 2,
					criticalDiagnosticCount: 1,
					activeSurgeryCount: 0,
					followUpCount: 0,
					documentCount: docCount,
					amendmentCount: 0,
				},
				closeReadiness: {
					hasSafetyAssessment: true,
					hasVitals: true,
					hasSoapContent: true,
					hasDiagnosis: true,
					pendingLabCount: 2,
					pendingInHouseLabCount: 2,
					pendingOutsourcedLabCount: 0,
					activeSurgeryCount: 0,
				},
			};
			continue;
		}

		const fallbackDemographics =
			SEED_SYNTHETIC_PET_DEMOGRAPHICS_BY_PET_ID[enc.petId];
		const baseWeight = fallbackDemographics?.initialWeightKg ?? 6.5;
		const isAssessed =
			enc.allergyAssessmentStatus !== "UNASSESSED" &&
			enc.conditionAssessmentStatus !== "UNASSESSED";

		detailExtensionsByEncounterId[enc.encounterId] = {
			initialAllergyHistory:
				enc.encounterId === 6
					? "เจ้าของแจ้งว่าเคยคันผิวหนังและเกาหูบ่อยหลังเปลี่ยนอาหารเม็ด (รอยืนยัน)"
					: enc.allergyAssessmentStatus === "HAS_ALLERGIES"
						? "เคยมีประวัติแพ้ยาปฏิชีวนะ"
						: enc.allergyAssessmentStatus === "NO_KNOWN_ALLERGIES"
							? "ไม่มีประวัติแพ้ยา"
							: null,
			initialMedicalHistory:
				enc.encounterId === 6
					? "มีอาการไอแห้งเป็นบางครั้งเวลาตื่นเต้น และเคยมีเสียงหัวใจรั่ว (แจ้งตอนลงทะเบียน)"
					: enc.conditionAssessmentStatus === "HAS_CONDITIONS"
						? "มีโรคประจำตัวที่ต้องเฝ้าระวัง"
						: enc.conditionAssessmentStatus === "NO_KNOWN_CONDITIONS"
							? "ไม่มีโรคประจำตัว"
							: null,
			safetyReviewedAt: isAssessed ? enc.startedAt : null,
			safetyReviewedByName: isAssessed ? enc.veterinarianName : null,
			dischargeInstructions: isClosed
				? "รับประทานยาตามสั่งให้ครบคอร์ส และสังเกตอาการอย่างใกล้ชิดภายใน 48 ชั่วโมง"
				: null,
			weightSummary: {
				latestWeightKg: baseWeight,
				previousWeightKg: null,
				deltaKg: null,
				latestMeasuredAt: enc.startedAt,
			},
			tabCounts: {
				safetyRiskCount:
					(enc.allergyAssessmentStatus === "HAS_ALLERGIES" ? 1 : 0) +
					(enc.conditionAssessmentStatus === "HAS_CONDITIONS" ? 1 : 0),
				dueVaccineCount: enc.petId === 9150 ? 1 : 0,
				activeMedicationCount: isClosed ? 1 : 0,
				pendingDiagnosticCount:
					enc.encounterId === 9
						? 1
						: enc.encounterStatus === "WAITING_RESULTS"
							? 1
							: 0,
				criticalDiagnosticCount: 0,
				activeSurgeryCount: 0,
				followUpCount: isClosed ? 1 : 0,
				documentCount: docCount,
				amendmentCount: 0,
			},
			closeReadiness: {
				hasSafetyAssessment: isAssessed,
				hasVitals: enc.encounterId !== 6,
				hasSoapContent: enc.encounterId !== 6,
				hasDiagnosis: isClosed || enc.encounterStatus === "READY_FOR_DISCHARGE",
				pendingLabCount:
					enc.encounterId === 9
						? 1
						: enc.encounterStatus === "WAITING_RESULTS"
							? 1
							: 0,
				pendingInHouseLabCount:
					enc.encounterStatus === "WAITING_RESULTS" ? 1 : 0,
				pendingOutsourcedLabCount: enc.encounterId === 9 ? 1 : 0,
				activeSurgeryCount: 0,
			},
		};
	}

	const vitalSignsByEncounterId: Record<
		number,
		readonly EncounterVitalSignItemDto[]
	> = {};
	const clinicalNotesByEncounterId: Record<number, EncounterClinicalNoteDto> =
		{};
	const diagnosesByEncounterId: Record<
		number,
		readonly EncounterDiagnosisItemDto[]
	> = {};

	let vitalSeq = 1;
	let noteSeq = 1;
	let diagSeq = 1;

	for (const enc of encounters) {
		const ext = detailExtensionsByEncounterId[enc.encounterId];
		const isClosed = enc.encounterStatus === "CLOSED";
		const isCancelled = enc.encounterStatus === "CANCELLED";

		if (enc.encounterId === 1) {
			vitalSignsByEncounterId[enc.encounterId] = [
				{
					vitalSignId: vitalSeq++,
					encounterId: enc.encounterId,
					petId: enc.petId,
					temperatureC: 38.2,
					heartRateBpm: 155,
					respiratoryRateBpm: 36,
					mucousMembrane: "PINK",
					crtSeconds: 1.5,
					dehydrationPercent: 0,
					bcsScore: 5,
					painScore: 2,
					notes: "ตอบสนองดีขึ้นหลังได้รับยาลดบวมและพ่นออกซิเจน",
					measuredAt: buildBangkokIsoDateTime(todayIso, 10 * 60 + 5),
					recordedByName: enc.veterinarianName,
				},
				{
					vitalSignId: vitalSeq++,
					encounterId: enc.encounterId,
					petId: enc.petId,
					temperatureC: 38.4,
					heartRateBpm: 178,
					respiratoryRateBpm: 48,
					mucousMembrane: "INJECTED",
					crtSeconds: 2,
					dehydrationPercent: 5,
					bcsScore: 5,
					painScore: 4,
					notes: "แรกรับมีอาการหน้าบวม ลมพิษขึ้นตามลำตัว และหายใจหอบ",
					measuredAt: enc.startedAt,
					recordedByName: enc.veterinarianName,
				},
			];
			clinicalNotesByEncounterId[enc.encounterId] = {
				clinicalNoteId: noteSeq++,
				encounterId: enc.encounterId,
				subjective:
					"เจ้าของแจ้งว่าโดนผึ้งต่อยบริเวณริมฝีปากและหน้าประมาณ 30 นาทีก่อนมาคลินิก จากนั้นเริ่มซึมและหายใจเร็ว",
				objective:
					"หน้าและริมฝีปากบวมแดง มีผื่นลมพิษกระจายบริเวณหน้าท้อง เยื่อเมือกสีชมพูเข้ม ฟังปอดไม่มีเสียงน้ำคั่ง",
				assessment: "ภาวะแพ้เฉียบพลันจากการถูกแมลงต่อย (เฝ้าระวังภาวะทางเดินหายใจบวม)",
				plan: "ฉีดยาต้านฮีสตามีนและลดการอักเสบ ให้ออกซิเจนและเฝ้าสังเกตสัญญาณชีพซ้ำทุก 20 นาที",
				isSigned: false,
				signedAt: null,
				signedByName: null,
				updatedAt: enc.updatedAt,
			};
			diagnosesByEncounterId[enc.encounterId] = [
				{
					diagnosisId: diagSeq++,
					encounterId: enc.encounterId,
					diagnosisName: "ภาวะแพ้เฉียบพลันจากการถูกแมลงต่อย",
					diagnosisType: "SYMPTOMATIC",
					isPrimary: true,
					notes: "ตอบสนองต่อยาลดแพ้ได้ดี เฝ้าระวังซ้ำต่ออีก 30 นาที",
					diagnosedByName: enc.veterinarianName,
					createdAt: enc.startedAt,
				},
				{
					diagnosisId: diagSeq++,
					encounterId: enc.encounterId,
					diagnosisName: "ลมพิษเฉียบพลันและหน้าบวม",
					diagnosisType: "CONFIRMED",
					isPrimary: false,
					notes: null,
					diagnosedByName: enc.veterinarianName,
					createdAt: enc.startedAt,
				},
			];
			continue;
		}

		if (enc.encounterId === 2) {
			vitalSignsByEncounterId[enc.encounterId] = [
				{
					vitalSignId: vitalSeq++,
					encounterId: enc.encounterId,
					petId: enc.petId,
					temperatureC: 38.6,
					heartRateBpm: 132,
					respiratoryRateBpm: 38,
					mucousMembrane: "PINK",
					crtSeconds: 1.5,
					dehydrationPercent: 0,
					bcsScore: 5,
					painScore: 5,
					notes: "วัดสัญญาณชีพแรกรับฉุกเฉินหลังทำแผลห้ามเลือด",
					measuredAt: enc.startedAt,
					recordedByName: enc.veterinarianName,
				},
			];
			clinicalNotesByEncounterId[enc.encounterId] = {
				clinicalNoteId: noteSeq++,
				encounterId: enc.encounterId,
				subjective: enc.chiefComplaint,
				objective: "พบบาดแผลถลอกบริเวณขาหน้าขวา ขอบแผลสะอาด มีอาการเจ็บเมื่อกดคลำ",
				assessment: null,
				plan: null,
				isSigned: false,
				signedAt: null,
				signedByName: null,
				updatedAt: enc.updatedAt,
			};
			diagnosesByEncounterId[enc.encounterId] = [];
			continue;
		}

		if (enc.encounterId === 3) {
			vitalSignsByEncounterId[enc.encounterId] = [
				{
					vitalSignId: vitalSeq++,
					encounterId: enc.encounterId,
					petId: enc.petId,
					temperatureC: 38.1,
					heartRateBpm: 168,
					respiratoryRateBpm: 30,
					mucousMembrane: "PALE",
					crtSeconds: 2,
					dehydrationPercent: 7,
					bcsScore: 4,
					painScore: 2,
					notes: "ขาดน้ำระดับปานกลาง เจาะเลือดส่งตรวจการทำงานของไตและตับ",
					measuredAt: enc.startedAt,
					recordedByName: enc.veterinarianName,
				},
			];
			clinicalNotesByEncounterId[enc.encounterId] = {
				clinicalNoteId: noteSeq++,
				encounterId: enc.encounterId,
				subjective:
					"อาเจียน 3 ครั้งและซึมไม่ทานอาหารตั้งแต่เมื่อคืน เจ้าของแจ้งว่ามีประวัติโรคไตเรื้อรังเดิม",
				objective: "เยื่อเมือกซีดเล็กน้อย ภาวะขาดน้ำประมาณ 7% คลำช่องท้องตึงเล็กน้อย",
				assessment: "สงสัยกระเพาะอาหารอักเสบร่วมกับภาวะขาดน้ำในสัตว์ป่วยโรคไตเรื้อรัง",
				plan: "รอผลตรวจเลือด ให้น้ำเกลือใต้ผิวหนังและฉีดยาแก้อาเจียน",
				isSigned: false,
				signedAt: null,
				signedByName: null,
				updatedAt: enc.updatedAt,
			};
			diagnosesByEncounterId[enc.encounterId] = [
				{
					diagnosisId: diagSeq++,
					encounterId: enc.encounterId,
					diagnosisName: "กระเพาะอาหารอักเสบเฉียบพลัน",
					diagnosisType: "PRELIMINARY",
					isPrimary: true,
					notes: "รอผลตรวจเลือดยืนยันค่าไตและอิเล็กโทรไลต์",
					diagnosedByName: enc.veterinarianName,
					createdAt: enc.startedAt,
				},
				{
					diagnosisId: diagSeq++,
					encounterId: enc.encounterId,
					diagnosisName: "โรคไตเรื้อรังระยะที่ 2",
					diagnosisType: "CONFIRMED",
					isPrimary: false,
					notes: "โรคร่วมเดิมที่ต้องระวังในการเลือกใช้ยา",
					diagnosedByName: enc.veterinarianName,
					createdAt: enc.startedAt,
				},
			];
			continue;
		}

		if (enc.encounterId === 6) {
			vitalSignsByEncounterId[enc.encounterId] = [];
			clinicalNotesByEncounterId[enc.encounterId] = {
				clinicalNoteId: noteSeq++,
				encounterId: enc.encounterId,
				subjective: null,
				objective: null,
				assessment: null,
				plan: null,
				isSigned: false,
				signedAt: null,
				signedByName: null,
				updatedAt: enc.updatedAt,
			};
			diagnosesByEncounterId[enc.encounterId] = [];
			continue;
		}

		vitalSignsByEncounterId[enc.encounterId] = isCancelled
			? []
			: [
					{
						vitalSignId: vitalSeq++,
						encounterId: enc.encounterId,
						petId: enc.petId,
						temperatureC: 38.5,
						heartRateBpm: 120,
						respiratoryRateBpm: 26,
						mucousMembrane: "PINK",
						crtSeconds: 1.5,
						dehydrationPercent: 0,
						bcsScore: 5,
						painScore: 0,
						notes: null,
						measuredAt: enc.startedAt,
						recordedByName: enc.veterinarianName,
					},
				];

		clinicalNotesByEncounterId[enc.encounterId] = {
			clinicalNoteId: noteSeq++,
			encounterId: enc.encounterId,
			subjective: enc.chiefComplaint,
			objective: isClosed ? "ตรวจร่างกายทั่วไปปกติ อุณหภูมิปกติ เยื่อเมือกสีชมพูชุ่มชื้น" : null,
			assessment: isClosed ? "อาการคงที่ เหมาะสมตามแผนการรักษา" : null,
			plan: isClosed ? (ext?.dischargeInstructions ?? null) : null,
			isSigned: isClosed,
			signedAt: isClosed ? enc.closedAt : null,
			signedByName: isClosed
				? (enc.closedByName ?? enc.veterinarianName)
				: null,
			updatedAt: enc.updatedAt,
		};

		diagnosesByEncounterId[enc.encounterId] =
			isClosed || enc.encounterStatus === "READY_FOR_DISCHARGE"
				? [
						{
							diagnosisId: diagSeq++,
							encounterId: enc.encounterId,
							diagnosisName:
								enc.encounterType === "VACCINATION" ||
								enc.encounterType === "HEALTH_CHECK"
									? "สุขภาพแข็งแรงปกติ"
									: "ภาวะสุขภาพตามอาการแรกรับ",
							diagnosisType: "CONFIRMED",
							isPrimary: true,
							notes: null,
							diagnosedByName: enc.veterinarianName,
							createdAt: enc.startedAt,
						},
					]
				: [];
	}

	return remapEncountersSeedToRealParties({
		referenceTodayIso: todayIso,
		encounters,
		medicalDocuments,
		detailExtensionsByEncounterId,
		vitalSignsByEncounterId,
		clinicalNotesByEncounterId,
		diagnosesByEncounterId,
		amendmentsByEncounterId: {
			20: [
				{
					amendmentId: 1,
					encounterId: 20,
					targetSection: "SURGERY_RECORD",
					amendmentReason:
						"เจ้าของโทรศัพท์สอบถามเพิ่มเติมหลังกลับบ้านเกี่ยวกับระยะเวลาสวมปลอกคอกันเลีย",
					amendmentContent:
						"แนะนำเพิ่มเติมให้สวมปลอกคอกันเลียต่อเนื่องจนครบวันนัดตัดไหม และงดอาบน้ำจนกว่าแผลผ่าตัดจะปิดสนิท",
					amendedByName: vetName,
					createdAt: buildBangkokIsoDateTime(yesterdayIso, 18 * 60 + 20),
				},
			],
		},
		clinicServiceChargesByEncounterId: {
			1: [
				{
					serviceChargeId: 201,
					encounterId: 1,
					serviceCatalogId: 8,
					serviceNameSnapshot: "ให้น้ำเกลือใต้ผิวหนัง / ฉีดยาต่อเนื่อง",
					unitPriceSnapshot: 350,
					quantity: 1,
					lineTotal: 350,
					linkedVaccineRecordId: null,
					linkedSurgeryId: null,
					sourceKind: "CLINIC_SERVICE",
					isBillable: true,
					notes: "ฉีดยาต้านฮีสตามีนและเฝ้าระวังอาการแพ้เฉียบพลัน",
					recordedByName: vetName,
					createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 55),
				},
			],
			3: [
				{
					serviceChargeId: 202,
					encounterId: 3,
					serviceCatalogId: 1,
					serviceNameSnapshot: "ตรวจรักษาทั่วไปและให้คำปรึกษา",
					unitPriceSnapshot: 300,
					quantity: 1,
					lineTotal: 300,
					linkedVaccineRecordId: null,
					linkedSurgeryId: null,
					sourceKind: "CLINIC_SERVICE",
					isBillable: true,
					notes: null,
					recordedByName: vetName,
					createdAt: q3StartedAt,
				},
				{
					serviceChargeId: 203,
					encounterId: 3,
					serviceCatalogId: 8,
					serviceNameSnapshot: "ให้น้ำเกลือใต้ผิวหนัง / ฉีดยาต่อเนื่อง",
					unitPriceSnapshot: 350,
					quantity: 1,
					lineTotal: 350,
					linkedVaccineRecordId: null,
					linkedSurgeryId: null,
					sourceKind: "CLINIC_SERVICE",
					isBillable: true,
					notes: "ให้น้ำเกลือใต้ผิวหนังและฉีดยาแก้อาเจียนระหว่างรอผลเลือด",
					recordedByName: vetName,
					createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 18),
				},
			],
			7: [
				{
					serviceChargeId: 204,
					encounterId: 7,
					serviceCatalogId: 22,
					serviceNameSnapshot: "ล้างแผลและทำแผลต่อเนื่อง",
					unitPriceSnapshot: 200,
					quantity: 1,
					lineTotal: 200,
					linkedVaccineRecordId: null,
					linkedSurgeryId: null,
					sourceKind: "CLINIC_SERVICE",
					isBillable: true,
					notes: "ล้างแผลหลังเปิดระบายหนองและทายาฆ่าเชื้อ",
					recordedByName: vetName,
					createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 30),
				},
				{
					serviceChargeId: 206,
					encounterId: 7,
					serviceCatalogId: 17,
					serviceNameSnapshot: "ผ่าตัดเล็ก เย็บแผล / เปิดระบายฝี",
					unitPriceSnapshot: 2500,
					quantity: 1,
					lineTotal: 2500,
					linkedVaccineRecordId: null,
					linkedSurgeryId: 1,
					sourceKind: "SURGERY_RECORD",
					isBillable: true,
					notes: "ค่าผ่าตัดเปิดระบายฝีและเย็บตกแต่งแผล (SUR-202612-OP0001)",
					recordedByName: vetName,
					createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 5),
				},
			],
			9: [
				{
					serviceChargeId: 205,
					encounterId: 9,
					serviceCatalogId: 5,
					serviceNameSnapshot: "ตรวจติดตามอาการและปรับแผนรักษา",
					unitPriceSnapshot: 250,
					quantity: 1,
					lineTotal: 250,
					linkedVaccineRecordId: null,
					linkedSurgeryId: null,
					sourceKind: "CLINIC_SERVICE",
					isBillable: true,
					notes: null,
					recordedByName: vetName,
					createdAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 25),
				},
			],
			20: [
				{
					serviceChargeId: 207,
					encounterId: 20,
					serviceCatalogId: 9,
					serviceNameSnapshot: "ผ่าตัดทำหมันสุนัข",
					unitPriceSnapshot: 2800,
					quantity: 1,
					lineTotal: 2800,
					linkedVaccineRecordId: null,
					linkedSurgeryId: 2,
					sourceKind: "SURGERY_RECORD",
					isBillable: true,
					notes: "ค่าผ่าตัดทำหมันสุนัข (SUR-202612-OP0002)",
					recordedByName: vetName,
					createdAt: buildBangkokIsoDateTime(yesterdayIso, 14 * 60 + 10),
				},
			],
		},
		inClinicMedicationsByEncounterId: {
			1: [
				{
					inClinicMedicationId: 301,
					encounterId: 1,
					petId: 9141,
					productId: 16,
					productNameSnapshot: "Chlorpheniramine 10 mg/mL (ยาฉีดต้านฮีสตามีน)",
					genericNameSnapshot:
						"Chlorpheniramine maleate injectable antihistamine",
					productCategory: "MEDICATION",
					qtyUsed: 0.5,
					unitNameSnapshot: "มล.",
					unitPriceSnapshot: 90,
					lineTotal: 45,
					isBillable: true,
					syncStatus: "PENDING_PHARMACY_SYNC",
					notes: "ฉีดเข้ากล้ามเนื้อหลังประเมินอาการลมพิษและหน้าบวม",
					recordedByName: vetName,
					createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 56),
				},
				{
					inClinicMedicationId: 302,
					encounterId: 1,
					petId: 9141,
					productId: 19,
					productNameSnapshot: "กระบอกฉีดยาปราศจากเชื้อ 3 มล. พร้อมเข็ม 23G",
					genericNameSnapshot:
						"Disposable Sterile Syringe 3 mL with Needle 23G",
					productCategory: "MEDICAL_SUPPLY",
					qtyUsed: 1,
					unitNameSnapshot: "ชุด",
					unitPriceSnapshot: 15,
					lineTotal: 0,
					isBillable: false,
					syncStatus: "PENDING_PHARMACY_SYNC",
					notes: "รวมในค่าหัตถการฉีดยาแล้ว",
					recordedByName: vetName,
					createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 56),
				},
			],
			3: [
				{
					inClinicMedicationId: 303,
					encounterId: 3,
					petId: 9106,
					productId: 13,
					productNameSnapshot: "Maropitant Citrate 10 mg/mL (ยาฉีดแก้อาเจียน)",
					genericNameSnapshot:
						"Maropitant injectable solution (NK-1 receptor antagonist)",
					productCategory: "MEDICATION",
					qtyUsed: 0.45,
					unitNameSnapshot: "มล.",
					unitPriceSnapshot: 200,
					lineTotal: 90,
					isBillable: true,
					syncStatus: "PENDING_PHARMACY_SYNC",
					notes: "ฉีดใต้ผิวหนังขนาด 1 มก./กก. ลดอาการคลื่นไส้อาเจียน",
					recordedByName: vetName,
					createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 18),
				},
				{
					inClinicMedicationId: 304,
					encounterId: 3,
					petId: 9106,
					productId: 18,
					productNameSnapshot: "น้ำเกลือปราศจากเชื้อ 0.9% Normal Saline",
					genericNameSnapshot:
						"Sodium Chloride 0.9% Intravenous / Subcutaneous Infusion",
					productCategory: "MEDICATION",
					qtyUsed: 150,
					unitNameSnapshot: "มล.",
					unitPriceSnapshot: 1.5,
					lineTotal: 225,
					isBillable: true,
					syncStatus: "PENDING_PHARMACY_SYNC",
					notes: "ให้สารน้ำใต้ผิวหนังชดเชยภาวะขาดน้ำระดับปานกลาง",
					recordedByName: vetName,
					createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 19),
				},
				{
					inClinicMedicationId: 305,
					encounterId: 3,
					petId: 9106,
					productId: 19,
					productNameSnapshot: "กระบอกฉีดยาปราศจากเชื้อ 3 มล. พร้อมเข็ม 23G",
					genericNameSnapshot:
						"Disposable Sterile Syringe 3 mL with Needle 23G",
					productCategory: "MEDICAL_SUPPLY",
					qtyUsed: 2,
					unitNameSnapshot: "ชุด",
					unitPriceSnapshot: 15,
					lineTotal: 0,
					isBillable: false,
					syncStatus: "PENDING_PHARMACY_SYNC",
					notes: "รวมในค่าหัตถการแล้ว",
					recordedByName: vetName,
					createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 19),
				},
			],
		},
		prescriptionsByEncounterId: {
			3: [
				{
					prescriptionId: 501,
					prescriptionNumber: "RX-202612-OP0012",
					encounterId: 3,
					petId: 9106,
					prescribedById: vetId,
					prescribedByName: vetName,
					prescribedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 22),
					prescriptionStatus: "PENDING_DISPENSE",
					cancellationReason: null,
					notes: "ป้อนยาลดคลื่นไส้ก่อนให้อาหารอ่อน 30 นาที",
					items: [
						{
							prescriptionItemId: 5001,
							prescriptionId: 501,
							productId: 15,
							productNameSnapshot:
								"Sucralfate Oral Suspension (ยาเคลือบกระเพาะ)",
							genericNameSnapshot: "Sucralfate 1 g / 5 mL mucosal protectant",
							orderedQty: 30,
							unitNameSnapshot: "มล.",
							unitPriceSnapshot: 8,
							dosageInstruction: "ป้อนครั้งละ 1 มล. ก่อนอาหารอย่างน้อย 30 นาที",
							frequency: "วันละ 2 ครั้ง เช้า-เย็น",
							durationDays: 14,
							itemStatus: "PENDING",
							cancellationReason: null,
							notes: "เขย่าขวดก่อนดูดป้อนทุกครั้ง",
							createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 22),
						},
						{
							prescriptionItemId: 5002,
							prescriptionId: 501,
							productId: 14,
							productNameSnapshot: "Maropitant Citrate 16 mg (ยาเม็ดลดคลื่นไส้)",
							genericNameSnapshot: "Maropitant tablet oral anti-emetic",
							orderedQty: 2.5,
							unitNameSnapshot: "เม็ด",
							unitPriceSnapshot: 140,
							dosageInstruction: "ป้อนครั้งละ 0.5 เม็ด พร้อมอาหารมื้อเล็ก",
							frequency: "วันละ 1 ครั้ง",
							durationDays: 5,
							itemStatus: "PENDING",
							cancellationReason: null,
							notes: "ห้ามบดเม็ดยาเนื่องจากมีรสขม",
							createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 22),
						},
					],
				},
			],
			7: [
				{
					prescriptionId: 502,
					prescriptionNumber: "RX-202612-OP0015",
					encounterId: 7,
					petId: 9152,
					prescribedById: vetId,
					prescribedByName: vetName,
					prescribedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 42),
					prescriptionStatus: "PENDING_DISPENSE",
					cancellationReason: null,
					notes: "ดูแลแผลหลังทำแผลและรับยาต่อเนื่องให้ครบ 5 วัน",
					items: [
						{
							prescriptionItemId: 5003,
							prescriptionId: 502,
							productId: 12,
							productNameSnapshot: "Meloxicam 1.5 mg/mL (ยาน้ำลดปวดและอักเสบ)",
							genericNameSnapshot: "Meloxicam Oral Suspension (NSAIDs)",
							orderedQty: 7.5,
							unitNameSnapshot: "มล.",
							unitPriceSnapshot: 35,
							dosageInstruction: "ป้อนครั้งละ 0.5 มล. หลังอาหารทันที",
							frequency: "วันละ 1 ครั้ง",
							durationDays: 5,
							itemStatus: "PENDING",
							cancellationReason: null,
							notes: "หากพบอาการอาเจียนหรือถ่ายดำให้หยุดยาและแจ้งคลินิก",
							createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 42),
						},
						{
							prescriptionItemId: 5004,
							prescriptionId: 502,
							productId: 20,
							productNameSnapshot: "Metronidazole 200 mg (ยาปฏิชีวนะทางเดินอาหาร)",
							genericNameSnapshot:
								"Metronidazole antiprotozoal & antibacterial tablet",
							orderedQty: 10,
							unitNameSnapshot: "เม็ด",
							unitPriceSnapshot: 18,
							dosageInstruction: "ป้อนครั้งละ 1 เม็ด หลังอาหาร",
							frequency: "วันละ 2 ครั้ง เช้า-เย็น",
							durationDays: 5,
							itemStatus: "PENDING",
							cancellationReason: null,
							notes: null,
							createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 42),
						},
					],
				},
			],
			9: [
				{
					prescriptionId: 503,
					prescriptionNumber: "RX-202612-OP0008",
					encounterId: 9,
					petId: 9154,
					prescribedById: vetId,
					prescribedByName: vetName,
					prescribedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 30),
					prescriptionStatus: "PENDING_DISPENSE",
					cancellationReason: null,
					notes: null,
					items: [
						{
							prescriptionItemId: 5005,
							prescriptionId: 503,
							productId: 17,
							productNameSnapshot: "Prednisolone 5 mg (ยาลดอักเสบและต้านการแพ้)",
							genericNameSnapshot: "Prednisolone corticosteroid oral tablet",
							orderedQty: 7,
							unitNameSnapshot: "เม็ด",
							unitPriceSnapshot: 12,
							dosageInstruction: "ป้อนครั้งละ 1 เม็ด หลังอาหารเช้า",
							frequency: "วันละ 1 ครั้ง",
							durationDays: 7,
							itemStatus: "PENDING",
							cancellationReason: null,
							notes: null,
							createdAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 30),
						},
					],
				},
			],
		},
		diagnosticOrdersByEncounterId: {
			1: [
				{
					diagnosticOrderId: 701,
					orderNumber: "LAB-202612-TK0001",
					encounterId: 1,
					petId: 9141,
					diagnosticCatalogId: 7,
					diagnosticCode: "DIA-KIT-01",
					diagnosticName: "ชุดตรวจคัดกรองโรคติดเชื้อ (ชุดตรวจเร็ว)",
					diagnosticType: "TEST_KIT",
					executionMode: "IN_HOUSE",
					serviceCatalogId: 29,
					unitPrice: 650,
					orderedById: vetId,
					orderedByName: vetName,
					orderedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 50),
					externalLabName: null,
					orderStatus: "SPECIMEN_COLLECTED",
					clinicalIndication: "หอบหายใจเร็ว ซึมเฉับพลัน คัดกรองพยาธิหนอนหัวใจเบื้องต้น",
					summaryNotes: null,
					reviewedById: null,
					reviewedByName: null,
					reviewedAt: null,
					cancellationReason: null,
					results: [],
					attachments: [],
				},
			],
			2: [
				{
					diagnosticOrderId: 702,
					orderNumber: "LAB-202612-XR0002",
					encounterId: 2,
					petId: 9105,
					diagnosticCatalogId: 8,
					diagnosticCode: "DIA-XR-01",
					diagnosticName: "ถ่ายภาพรังสีเอกซเรย์ (X-Ray)",
					diagnosticType: "XRAY",
					executionMode: "IN_HOUSE",
					serviceCatalogId: 21,
					unitPrice: 800,
					orderedById: vetId,
					orderedByName: vetName,
					orderedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 36),
					externalLabName: null,
					orderStatus: "RESULT_READY",
					clinicalIndication:
						"อุบัติเหตุถูกรถเฉี่ยว หายใจเร็ว ตรวจประเมินช่องอกและกระดูกซี่โครง",
					summaryNotes:
						"ภาพถ่ายช่องอกด้านข้างและท่านอนหงายไม่พบลมรั่วในช่องเยื่อหุ้มปอด กระดูกซี่โครงต่อเนื่องปกติ",
					reviewedById: null,
					reviewedByName: null,
					reviewedAt: null,
					cancellationReason: null,
					results: [],
					attachments: [
						{
							attachmentId: 801,
							diagnosticOrderId: 702,
							fileName: "xray_thorax_choke_01.png",
							mimeType: "image/png",
							fileSizeBytes: 58012,
							fileUrl: buildSampleDiagnosticPngDataUrl("XRAY"),
							uploadedByName: "พว. กชกร สมใจ",
							uploadedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 44),
						},
					],
				},
			],
			3: [
				{
					diagnosticOrderId: 703,
					orderNumber: "LAB-202612-CH0003",
					encounterId: 3,
					petId: 9106,
					diagnosticCatalogId: 2,
					diagnosticCode: "DIA-CHEM-01",
					diagnosticName: "ตรวจค่าเคมีตับ ไต และอิเล็กโทรไลต์",
					diagnosticType: "BLOOD_CHEMISTRY",
					executionMode: "IN_HOUSE",
					serviceCatalogId: 26,
					unitPrice: 950,
					orderedById: vetId,
					orderedByName: vetName,
					orderedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 8),
					externalLabName: null,
					orderStatus: "RESULT_READY",
					clinicalIndication:
						"แมวป่วยโรคไตเรื้อรัง อาเจียน 3 ครั้ง ประเมินค่าไตและระดับโพแทสเซียมเร่งด่วน",
					summaryNotes:
						"ค่า BUN และ Creatinine สูงกว่าระดับอ้างอิง ร่วมกับภาวะโพแทสเซียมสูงระดับวิกฤต",
					reviewedById: null,
					reviewedByName: null,
					reviewedAt: null,
					cancellationReason: null,
					results: [
						{
							diagnosticResultId: 901,
							diagnosticOrderId: 703,
							parameterName: "BUN",
							resultValue: "42.0",
							numericValue: 42,
							unit: "mg/dL",
							referenceRange: "16 - 36",
							abnormalFlag: "HIGH",
							interpretationNotes: "ค่าของเสียในเลือดสูงกว่าช่วงอ้างอิง",
							isCustomParameter: false,
							recordedByName: "พว. กชกร สมใจ",
							recordedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 18),
						},
						{
							diagnosticResultId: 902,
							diagnosticOrderId: 703,
							parameterName: "Creatinine",
							resultValue: "2.80",
							numericValue: 2.8,
							unit: "mg/dL",
							referenceRange: "0.8 - 2.4",
							abnormalFlag: "HIGH",
							interpretationNotes: "เฝ้าระวังภาวะไตวายเฉียบพลันซ้อนโรคไตเดิม",
							isCustomParameter: false,
							recordedByName: "พว. กชกร สมใจ",
							recordedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 18),
						},
						{
							diagnosticResultId: 903,
							diagnosticOrderId: 703,
							parameterName: "Potassium (K+)",
							resultValue: "6.4",
							numericValue: 6.4,
							unit: "mmol/L",
							referenceRange: "3.5 - 5.3",
							abnormalFlag: "CRITICAL",
							interpretationNotes:
								"โพแทสเซียมสูงระดับวิกฤต แจ้งสัตวแพทย์พิจารณาให้สารน้ำปรับสมดุล",
							isCustomParameter: false,
							recordedByName: "พว. กชกร สมใจ",
							recordedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 18),
						},
						{
							diagnosticResultId: 904,
							diagnosticOrderId: 703,
							parameterName: "SDMA",
							resultValue: "18.0",
							numericValue: 18,
							unit: "ug/dL",
							referenceRange: "0 - 14",
							abnormalFlag: "HIGH",
							interpretationNotes: "เพิ่มตรวจประเมินการกรองของไตเฉพาะเคส",
							isCustomParameter: true,
							recordedByName: "พว. กชกร สมใจ",
							recordedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 19),
						},
					],
					attachments: [
						{
							attachmentId: 802,
							diagnosticOrderId: 703,
							fileName: "chemistry_report_lucky.pdf",
							mimeType: "application/pdf",
							fileSizeBytes: 1842,
							fileUrl: buildSampleDiagnosticPdfDataUrl({
								title: "LAB-202612-CH0003 Chemistry Panel - Lucky",
								lines: [
									"Patient: Lucky (Feline / Scottish Fold)",
									"BUN: 42.0 mg/dL (Ref 16 - 36) [HIGH]",
									"Creatinine: 2.80 mg/dL (Ref 0.8 - 2.4) [HIGH]",
									"Potassium (K+): 6.4 mmol/L (Ref 3.5 - 5.3) [CRITICAL]",
									"SDMA (Custom): 18.0 ug/dL (Ref 0 - 14) [HIGH]",
								],
							}),
							uploadedByName: "พว. กชกร สมใจ",
							uploadedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 19),
						},
					],
				},
				{
					diagnosticOrderId: 704,
					orderNumber: "LAB-202612-US0004",
					encounterId: 3,
					petId: 9106,
					diagnosticCatalogId: 9,
					diagnosticCode: "DIA-US-01",
					diagnosticName: "ตรวจอัลตราซาวนด์ช่องท้อง",
					diagnosticType: "ULTRASOUND",
					executionMode: "IN_HOUSE",
					serviceCatalogId: 30,
					unitPrice: 1200,
					orderedById: vetId,
					orderedByName: vetName,
					orderedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 10),
					externalLabName: null,
					orderStatus: "RESULT_READY",
					clinicalIndication: "ตรวจดูโครงสร้างเนื้อไตและตะกอนในกระเพาะปัสสาวะ",
					summaryNotes:
						"เนื้อไตทั้งสองข้างความเข้มเสียงเพิ่มขึ้นเล็กน้อย พบก้อนนิ่วขนาดเล็กในกระเพาะปัสสาวะ รอสัตวแพทย์แปลผลและรับรอง",
					reviewedById: null,
					reviewedByName: null,
					reviewedAt: null,
					cancellationReason: null,
					results: [],
					attachments: [
						{
							attachmentId: 803,
							diagnosticOrderId: 704,
							fileName: "us_kidney_bladder_lucky.png",
							mimeType: "image/png",
							fileSizeBytes: 58012,
							fileUrl: buildSampleDiagnosticPngDataUrl("ULTRASOUND"),
							uploadedByName: "พว. กชกร สมใจ",
							uploadedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 22),
						},
					],
				},
			],
			5: [
				{
					diagnosticOrderId: 705,
					orderNumber: "LAB-202612-CH0005",
					encounterId: 5,
					petId: 9150,
					diagnosticCatalogId: 3,
					diagnosticCode: "DIA-PREAN-01",
					diagnosticName: "ตรวจเลือดก่อนวางยาสลบ",
					diagnosticType: "BLOOD_CHEMISTRY",
					executionMode: "IN_HOUSE",
					serviceCatalogId: 20,
					unitPrice: 900,
					orderedById: vetId,
					orderedByName: vetName,
					orderedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 41),
					externalLabName: null,
					orderStatus: "REVIEWED",
					clinicalIndication: "ประเมินความพร้อมของตับและไตก่อนทำหมันเพศเมีย",
					summaryNotes:
						"ค่าเลือดตับและไตอยู่ในเกณฑ์ปกติทั้งหมด สามารถวางแผนวางยาสลบเพื่อทำหมันได้",
					reviewedById: vetId,
					reviewedByName: vetName,
					reviewedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 48),
					cancellationReason: null,
					results: [
						{
							diagnosticResultId: 905,
							diagnosticOrderId: 705,
							parameterName: "ALT",
							resultValue: "44",
							numericValue: 44,
							unit: "U/L",
							referenceRange: "12 - 115",
							abnormalFlag: "NORMAL",
							interpretationNotes: null,
							isCustomParameter: false,
							recordedByName: vetName,
							recordedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 46),
						},
						{
							diagnosticResultId: 906,
							diagnosticOrderId: 705,
							parameterName: "Creatinine",
							resultValue: "1.1",
							numericValue: 1.1,
							unit: "mg/dL",
							referenceRange: "0.8 - 2.4",
							abnormalFlag: "NORMAL",
							interpretationNotes: null,
							isCustomParameter: false,
							recordedByName: vetName,
							recordedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 46),
						},
					],
					attachments: [],
				},
			],
			9: [
				{
					diagnosticOrderId: 706,
					orderNumber: "LAB-202612-OT0006",
					encounterId: 9,
					petId: 9154,
					diagnosticCatalogId: 10,
					diagnosticCode: "DIA-EXT-CUL",
					diagnosticName: "ส่งตรวจเพาะเชื้อแบคทีเรียและความไวต่อยา",
					diagnosticType: "OTHER",
					executionMode: "OUTSOURCED",
					serviceCatalogId: 31,
					unitPrice: 1400,
					orderedById: vetId,
					orderedByName: vetName,
					orderedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 28),
					externalLabName: "ห้องปฏิบัติการตรวจวินิจฉัยสัตวแพทย์ IDEXX",
					orderStatus: "ORDERED",
					clinicalIndication:
						"ผิวหนังอักเสบเรื้อรังไม่ตอบสนองต่อยาปฏิชีวนะเดิม รอผลเพาะเชื้อ 3–5 วัน",
					summaryNotes: null,
					reviewedById: null,
					reviewedByName: null,
					reviewedAt: null,
					cancellationReason: null,
					results: [],
					attachments: [],
				},
			],
		},
		treatmentConsentsByEncounterId: {
			7: [
				{
					treatmentConsentId: 1,
					consentNumber: "TCN-202612-OP0001",
					encounterId: 7,
					petId: 9152,
					ownerId: 9052,
					costEstimateId: 3,
					costEstimateNumber: "EST-202612-SR0007",
					procedureSummary:
						"เปิดระบายฝี ล้างโพรงหนอง และเย็บตกแต่งแผลบริเวณสะโพกซ้าย (ผ่าตัดไป-กลับ)",
					risksExplained:
						"อธิบายความเสี่ยงการฉีดยาชาและยาซึม ภาวะแผลติดเชื้อซ้ำ เลือดซึมหลังทำหัตถการ และความจำเป็นในการใส่ปลอกคอกันเลีย",
					isGranted: true,
					signedByName: "นางรุ่งนภา เจริญสุข",
					relationshipToPet: "OWNER",
					signatureFileName: "consent-signature-copter.png",
					signatureMimeType: "image/png",
					signatureFileUrl: buildSampleConsentSignaturePngDataUrl(),
					explainedById: vetId,
					explainedByName: vetName,
					signedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 2),
					createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 2),
				},
			],
			20: [
				{
					treatmentConsentId: 2,
					consentNumber: "TCN-202612-OP0002",
					encounterId: 20,
					petId: 9165,
					ownerId: 9065,
					costEstimateId: 4,
					costEstimateNumber: "EST-202612-SR0020",
					procedureSummary:
						"ผ่าตัดทำหมันสุนัขเพศผู้ภายใต้การวางยาสลบทั่วไปและเฝ้าระวังพักฟื้นระหว่างวัน",
					risksExplained:
						"อธิบายความเสี่ยงการดมยาสลบ ภาวะบวมหลังผ่าตัด การดูแลแผลไม่ให้เปียกน้ำ และนัดตรวจแผลในวันที่ 7",
					isGranted: true,
					signedByName: "นายชัยวัฒน์ ประเสริฐ",
					relationshipToPet: "OWNER",
					signatureFileName: "consent-signed-singto.pdf",
					signatureMimeType: "application/pdf",
					signatureFileUrl: buildSampleDiagnosticPdfDataUrl({
						title: "Treatment and Anesthesia Consent - TCN-202612-OP0002",
						lines: [
							"Pet: Singto (Golden Retriever, Male)",
							"Owner: Chaiwat Prasert (Signed & Granted)",
							"Estimate Reference: EST-202612-SR0020 (2,800 - 3,200 THB)",
							"Witnessed By: Dr. Somsak Jaidee",
						],
					}),
					explainedById: vetId,
					explainedByName: vetName,
					signedAt: buildBangkokIsoDateTime(yesterdayIso, 13 * 60 + 58),
					createdAt: buildBangkokIsoDateTime(yesterdayIso, 13 * 60 + 58),
				},
			],
		},
		surgeryRecordsByEncounterId: {
			7: [
				{
					surgeryRecordId: 1,
					surgeryNumber: "SUR-202612-OP0001",
					encounterId: 7,
					petId: 9152,
					serviceCatalogId: 17,
					serviceNameSnapshot: "ผ่าตัดเล็ก เย็บแผล / เปิดระบายฝี",
					servicePriceSnapshot: 2500,
					treatmentConsentId: 1,
					treatmentConsentNumber: "TCN-202612-OP0001",
					procedureCategory: "MINOR_PROCEDURE",
					procedureName: "เปิดระบายฝี ล้างโพรงหนอง และเย็บแผลสะโพกซ้าย",
					leadVeterinarianId: vetId,
					leadVeterinarianName: vetName,
					assistantStaffId: assistantId,
					assistantStaffName: assistantName,
					anesthesiaType: "LOCAL",
					anestheticAgentsUsed:
						"ยาชาเฉพาะที่ Lidocaine 2% 1.5 มล. ร่วมกับยาแก้ปวด Meloxicam ฉีดเข้าใต้ผิวหนัง",
					startedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 5),
					endedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 28),
					operativeFindings:
						"พบโพรงฝีขนาด 3 ซม. บริเวณสะโพกซ้าย มีหนองข้นปนเลือด ระบายหนองออกหมดและล้างด้วยน้ำเกลือปราศจากเชื้อ",
					complications: null,
					recoverySummary:
						"รู้สึกตัวดี ยืนและเดินได้ปกติ ไม่มีเลือดซึมจากปากแผล พร้อมให้เจ้าของรับกลับบ้านภายในวันเดียว",
					homeCareInstructions:
						"ใส่ปลอกคอกันเลียตลอด 24 ชม. ห้ามแผลโดนน้ำ 5–7 วัน และป้อนยาปฏิชีวนะต่อเนื่องจนครบคอร์ส",
					surgeryStatus: "DISCHARGED_HOME",
					cancellationReason: null,
					referredHospitalName: null,
					linkedServiceChargeId: 206,
					monitoringLogs: [
						{
							monitoringLogId: 1,
							surgeryRecordId: 1,
							phase: "PRE_OP",
							recordedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 4),
							heartRateBpm: 124,
							respiratoryRateBpm: 28,
							spo2Percent: 99,
							temperatureC: 38.6,
							notes: "สัตว์ตื่นตัว หายใจสะดวก ก่อนฉีดยาชาเฉพาะที่",
							recordedById: assistantId,
							recordedByName: assistantName,
						},
						{
							monitoringLogId: 2,
							surgeryRecordId: 1,
							phase: "INTRA_OP",
							recordedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 18),
							heartRateBpm: 118,
							respiratoryRateBpm: 24,
							spo2Percent: 98,
							temperatureC: 38.5,
							notes: "ให้ความร่วมมือดี ไม่มีอาการเจ็บปวดระหว่างล้างโพรงฝี",
							recordedById: assistantId,
							recordedByName: assistantName,
						},
						{
							monitoringLogId: 3,
							surgeryRecordId: 1,
							phase: "RECOVERY",
							recordedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 40),
							heartRateBpm: 116,
							respiratoryRateBpm: 24,
							spo2Percent: 99,
							temperatureC: 38.5,
							notes: "แผลแห้งเรียบร้อย สัญญาณชีพปกติทุกรายการ",
							recordedById: assistantId,
							recordedByName: assistantName,
						},
					],
					createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 5),
					updatedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 48),
				},
			],
			20: [
				{
					surgeryRecordId: 2,
					surgeryNumber: "SUR-202612-OP0002",
					encounterId: 20,
					petId: 9165,
					serviceCatalogId: 9,
					serviceNameSnapshot: "ผ่าตัดทำหมันสุนัข",
					servicePriceSnapshot: 2800,
					treatmentConsentId: 2,
					treatmentConsentNumber: "TCN-202612-OP0002",
					procedureCategory: "SURGERY",
					procedureName: "ผ่าตัดทำหมันสุนัขเพศผู้ (Orchiectomy)",
					leadVeterinarianId: vetId,
					leadVeterinarianName: vetName,
					assistantStaffId: assistantId,
					assistantStaffName: assistantName,
					anesthesiaType: "GENERAL",
					anestheticAgentsUsed:
						"นำสลบ Propofol ทางหลอดเลือดดำ และคงสลบด้วยก๊าซ Isoflurane 1.8%",
					startedAt: buildBangkokIsoDateTime(yesterdayIso, 14 * 60 + 10),
					endedAt: buildBangkokIsoDateTime(yesterdayIso, 14 * 60 + 45),
					operativeFindings:
						"ผูกมัดหลอดเลือดและท่อนำอสุจิเรียบร้อย ไม่มีเลือดออกหลังเย็บปิดแผลชั้นใต้ผิวหนังและผิวหนัง",
					complications: null,
					recoverySummary:
						"ฟื้นจากยาสลบดี ถอดท่อช่วยหายใจหลังกลืนน้ำลายได้ เดินทรงตัวปกติและกลับบ้านได้ภายในวันเดียว",
					homeCareInstructions:
						"ใส่ปลอกคอกันเลีย งดกระโดดหรือวิ่งแรง 7 วัน และพามาตรวจแผลพร้อมตัดไหมครบกำหนด",
					surgeryStatus: "DISCHARGED_HOME",
					cancellationReason: null,
					referredHospitalName: null,
					linkedServiceChargeId: 207,
					monitoringLogs: [
						{
							monitoringLogId: 4,
							surgeryRecordId: 2,
							phase: "PRE_OP",
							recordedAt: buildBangkokIsoDateTime(yesterdayIso, 14 * 60 + 5),
							heartRateBpm: 112,
							respiratoryRateBpm: 26,
							spo2Percent: 99,
							temperatureC: 38.4,
							notes: "ชั่งน้ำหนักและเปิดเส้นให้น้ำเกลือก่อนนำสลบ",
							recordedById: assistantId,
							recordedByName: assistantName,
						},
						{
							monitoringLogId: 5,
							surgeryRecordId: 2,
							phase: "INTRA_OP",
							recordedAt: buildBangkokIsoDateTime(yesterdayIso, 14 * 60 + 25),
							heartRateBpm: 94,
							respiratoryRateBpm: 16,
							spo2Percent: 98,
							temperatureC: 37.8,
							notes: "เปิดแผ่นให้ความอบอุ่น สัญญาณชีพคงที่ระหว่างดมยาสลบ",
							recordedById: assistantId,
							recordedByName: assistantName,
						},
						{
							monitoringLogId: 6,
							surgeryRecordId: 2,
							phase: "RECOVERY",
							recordedAt: buildBangkokIsoDateTime(yesterdayIso, 15 * 60 + 30),
							heartRateBpm: 102,
							respiratoryRateBpm: 22,
							spo2Percent: 99,
							temperatureC: 38.2,
							notes: "ตื่นตัวเต็มที่ ยืนเดินมั่นคง พร้อมจำหน่ายกลับบ้าน",
							recordedById: assistantId,
							recordedByName: assistantName,
						},
					],
					createdAt: buildBangkokIsoDateTime(yesterdayIso, 14 * 60 + 10),
					updatedAt: buildBangkokIsoDateTime(yesterdayIso, 16 * 60 + 10),
				},
			],
		},
	});
}
