import { SEED_OWNER_EMPLOYEE } from "#/client/caches/employees/mocks/employees.mock-seed";
import {
	addDaysToIsoDate,
	buildBangkokIsoDateTime,
} from "#/client/shared/helpers/bangkok-time.helper";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type {
	EncounterClinicalNoteDto,
	EncounterCloseReadinessDto,
	EncounterDiagnosisItemDto,
	EncounterListItemDto,
	EncounterMedicalDocumentDto,
	EncounterTabBadgeCountsDto,
	EncounterVetSummaryDto,
	EncounterVitalSignItemDto,
	EncounterWeightSummaryDto,
} from "#/shared/schemas/encounters/encounter-responses.schema";
import type { PetDemographicsDto } from "#/shared/schemas/pets/pet-responses.schema";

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

export function createInitialEncountersSeed(
	todayIso = getTodayBangkokIsoDate(),
): EncountersMockSeedData {
	const yesterdayIso = addDaysToIsoDate(todayIso, -1);
	const vetId = SEED_OWNER_EMPLOYEE.employeeId;
	const vetName = SEED_OWNER_EMPLOYEE.fullName;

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
		// #5: IN_PROGRESS #3
		{
			encounterId: 5,
			encounterNumber: "ENC-202612-OP0005",
			queueEntryId: 105,
			queueDate: todayIso,
			queueNumber: "Q-006",
			queueSequenceNumber: 6,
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
			startedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 40),
			closedAt: null,
			closedByName: null,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 40),
		},
		// #6: WAITING_RESULTS #2
		{
			encounterId: 6,
			encounterNumber: "ENC-202612-OP0006",
			queueEntryId: 106,
			queueDate: todayIso,
			queueNumber: "Q-007",
			queueSequenceNumber: 7,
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
			startedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 25),
			closedAt: null,
			closedByName: null,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 25),
		},
		// #7: READY_FOR_DISCHARGE #1
		{
			encounterId: 7,
			encounterNumber: "ENC-202612-OP0007",
			queueEntryId: 107,
			queueDate: todayIso,
			queueNumber: "Q-008",
			queueSequenceNumber: 8,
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
			startedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 55),
			closedAt: null,
			closedByName: null,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 50),
		},
		// #8: CLOSED TODAY #2
		{
			encounterId: 8,
			encounterNumber: "ENC-202612-OP0008",
			queueEntryId: 108,
			queueDate: todayIso,
			queueNumber: "Q-009",
			queueSequenceNumber: 9,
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
			startedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 30),
			closedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 50),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 50),
		},
		// #9: CLOSED TODAY #3
		{
			encounterId: 9,
			encounterNumber: "ENC-202612-OP0009",
			queueEntryId: 109,
			queueDate: todayIso,
			queueNumber: "Q-010",
			queueSequenceNumber: 10,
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
			startedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 15),
			closedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 35),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 35),
		},
		// #10: CLOSED TODAY #4
		{
			encounterId: 10,
			encounterNumber: "ENC-202612-OP0010",
			queueEntryId: 110,
			queueDate: todayIso,
			queueNumber: "Q-011",
			queueSequenceNumber: 11,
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
			startedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 10),
			closedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 42),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 42),
		},
		// #11: CLOSED TODAY #5
		{
			encounterId: 11,
			encounterNumber: "ENC-202612-OP0011",
			queueEntryId: 111,
			queueDate: todayIso,
			queueNumber: "Q-012",
			queueSequenceNumber: 12,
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
			startedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 5),
			closedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 25),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 25),
		},
		// #12: CLOSED TODAY #6
		{
			encounterId: 12,
			encounterNumber: "ENC-202612-OP0012",
			queueEntryId: 112,
			queueDate: todayIso,
			queueNumber: "Q-013",
			queueSequenceNumber: 13,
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
			startedAt: buildBangkokIsoDateTime(todayIso, 7 * 60 + 55),
			closedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 18),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 18),
		},
		// #13: CLOSED TODAY #7
		{
			encounterId: 13,
			encounterNumber: "ENC-202612-OP0013",
			queueEntryId: 113,
			queueDate: todayIso,
			queueNumber: "Q-014",
			queueSequenceNumber: 14,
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
			startedAt: buildBangkokIsoDateTime(todayIso, 7 * 60 + 50),
			closedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 22),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 22),
		},
		// #14: CLOSED TODAY #8
		{
			encounterId: 14,
			encounterNumber: "ENC-202612-OP0014",
			queueEntryId: 114,
			queueDate: todayIso,
			queueNumber: "Q-015",
			queueSequenceNumber: 15,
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
			startedAt: buildBangkokIsoDateTime(todayIso, 7 * 60 + 45),
			closedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 5),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 5),
		},
		// #15: CLOSED TODAY #9
		{
			encounterId: 15,
			encounterNumber: "ENC-202612-OP0015",
			queueEntryId: 115,
			queueDate: todayIso,
			queueNumber: "Q-016",
			queueSequenceNumber: 16,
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
			startedAt: buildBangkokIsoDateTime(todayIso, 7 * 60 + 40),
			closedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 2),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 2),
		},
		// #16: CLOSED TODAY #10
		{
			encounterId: 16,
			encounterNumber: "ENC-202612-OP0016",
			queueEntryId: 116,
			queueDate: todayIso,
			queueNumber: "Q-017",
			queueSequenceNumber: 17,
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
			startedAt: buildBangkokIsoDateTime(todayIso, 7 * 60 + 30),
			closedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 12),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 12),
		},
		// #17: CLOSED TODAY #11
		{
			encounterId: 17,
			encounterNumber: "ENC-202612-OP0017",
			queueEntryId: 117,
			queueDate: todayIso,
			queueNumber: "Q-018",
			queueSequenceNumber: 18,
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
			startedAt: buildBangkokIsoDateTime(todayIso, 7 * 60 + 25),
			closedAt: buildBangkokIsoDateTime(todayIso, 7 * 60 + 50),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(todayIso, 7 * 60 + 50),
		},
		// #18: CLOSED TODAY #12
		{
			encounterId: 18,
			encounterNumber: "ENC-202612-OP0018",
			queueEntryId: 118,
			queueDate: todayIso,
			queueNumber: "Q-019",
			queueSequenceNumber: 19,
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
			startedAt: buildBangkokIsoDateTime(todayIso, 7 * 60 + 15),
			closedAt: buildBangkokIsoDateTime(todayIso, 7 * 60 + 38),
			closedByName: vetName,
			cancellationReason: null,
			updatedAt: buildBangkokIsoDateTime(todayIso, 7 * 60 + 38),
		},
		// #19: CANCELLED TODAY
		{
			encounterId: 19,
			encounterNumber: "ENC-202612-CN0019",
			queueEntryId: 119,
			queueDate: todayIso,
			queueNumber: "Q-020",
			queueSequenceNumber: 20,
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
			startedAt: buildBangkokIsoDateTime(todayIso, 7 * 60 + 10),
			closedAt: buildBangkokIsoDateTime(todayIso, 7 * 60 + 20),
			closedByName: vetName,
			cancellationReason: "เจ้าของสัตว์ขอย้ายไปตรวจโรงพยาบาลใกล้บ้าน",
			updatedAt: buildBangkokIsoDateTime(todayIso, 7 * 60 + 20),
		},
		// #20: CLOSED YESTERDAY #1 (History row, does NOT count in closedTodayCount)
		{
			encounterId: 20,
			encounterNumber: "ENC-202612-HS0020",
			queueEntryId: 120,
			queueDate: yesterdayIso,
			queueNumber: "Q-001",
			queueSequenceNumber: 1,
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
			queueEntryId: 121,
			queueDate: yesterdayIso,
			queueNumber: "Q-002",
			queueSequenceNumber: 2,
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
			issuedByVetName: vetName,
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
			issuedByVetName: vetName,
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
			issuedByVetName: vetName,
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
			issuedByVetName: vetName,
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
			issuedByVetName: vetName,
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
			issuedByVetName: vetName,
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
					enc.encounterStatus === "WAITING_RESULTS" ? 1 : 0,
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
				pendingLabCount: enc.encounterStatus === "WAITING_RESULTS" ? 1 : 0,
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

	return {
		referenceTodayIso: todayIso,
		encounters,
		medicalDocuments,
		detailExtensionsByEncounterId,
		vitalSignsByEncounterId,
		clinicalNotesByEncounterId,
		diagnosesByEncounterId,
	};
}
