import {
	SEED_OWNER_EMPLOYEE,
	toQueueVetSummary,
} from "#/client/caches/employees/mocks/employees.mock-seed";
import { getRealSeedParty } from "#/client/caches/shared/real-parties.mock-seed";
import { buildBangkokIsoDateTime } from "#/client/shared/helpers/bangkok-time.helper";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type {
	QueueBoardResponse,
	QueueEmergencyClientRecordDto,
	QueueEntryDto,
	QueueTodayAppointmentDto,
	QueueVetSummaryDto,
} from "#/shared/schemas/queues/queue-responses.schema";

export const SEED_QUEUE_VETS: readonly QueueVetSummaryDto[] = [
	toQueueVetSummary(SEED_OWNER_EMPLOYEE),
];

function buildQueuePartyFields(petId: number) {
	const party = getRealSeedParty(petId);
	return {
		ownerId: party.ownerId,
		ownerCode: party.ownerCode,
		ownerName: party.ownerName,
		ownerPhone: party.ownerPhone,
		petId: party.petId,
		petCode: party.petCode,
		petName: party.petName,
		speciesName: party.speciesName,
		speciesGroup: party.speciesGroup,
		breedName: party.breedName,
		petStatus: party.petStatus,
		petDemographics: party.petDemographics,
		clinicalSafety: party.clinicalSafety,
	};
}

function buildSeedTodayAppointments(
	todayIso: string,
): QueueTodayAppointmentDto[] {
	return [
		{
			appointmentId: 101,
			appointmentNumber: "APT-202612-AA0101",
			appointmentType: "HEALTH_CHECK",
			scheduledStartAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 30),
			scheduledEndAt: buildBangkokIsoDateTime(todayIso, 10 * 60),
			...buildQueuePartyFields(179),
			veterinarianId: 1,
			appointmentReason: "ตรวจสุขภาพประจำปีและตรวจเลือดคัดกรอง",
			bookingChannel: "LINE_OA",
			bookingStatus: "CHECKED_IN",
			confirmationStatus: "CONFIRMED",
			noShowNotes: null,
			internalNotes: "เจ้าของแจ้งว่าอดอาหารมาตั้งแต่ 22:00 น.",
			services: [
				{
					serviceCatalogId: 5,
					serviceNameSnapshot: "ฉีดวัคซีนพิษสุนัขบ้า + ป้องกันปรสิต",
					durationMinutes: 20,
					notes: "เจาะเลือดตรวจ CBC + เคมีตับไตหลังอดอาหาร",
				},
				{
					serviceCatalogId: 12,
					serviceNameSnapshot: "ตรวจออกใบรับรองสุขภาพสัตว์เลี้ยง",
					durationMinutes: 10,
					notes: "ลูกค้าต้องการรับใบรับรองฉบับภาษาอังกฤษ",
				},
			],
			linkedQueueEntryId: 1,
			linkedQueueNumber: "Q-001",
		},
		{
			appointmentId: 102,
			appointmentNumber: "APT-202612-AA0102",
			appointmentType: "VACCINATION",
			scheduledStartAt: buildBangkokIsoDateTime(todayIso, 10 * 60 + 30),
			scheduledEndAt: buildBangkokIsoDateTime(todayIso, 11 * 60),
			...buildQueuePartyFields(177),
			veterinarianId: 1,
			appointmentReason: "ฉีดวัคซีนรวมแมวประจำปี",
			bookingChannel: "PHONE",
			bookingStatus: "CONFIRMED",
			confirmationStatus: "CONFIRMED",
			noShowNotes: null,
			internalNotes: "แมวตื่นกลัวเสียงดัง โปรดเตรียมห้องตรวจเงียบ",
			services: [
				{
					serviceCatalogId: 4,
					serviceNameSnapshot: "ฉีดวัคซีนรวมแมว + ลิวคีเมีย",
					durationMinutes: 30,
				},
			],
			linkedQueueEntryId: null,
			linkedQueueNumber: null,
		},
		{
			appointmentId: 103,
			appointmentNumber: "APT-202612-AA0103",
			appointmentType: "DENTAL",
			scheduledStartAt: buildBangkokIsoDateTime(todayIso, 13 * 60),
			scheduledEndAt: buildBangkokIsoDateTime(todayIso, 13 * 60 + 45),
			...buildQueuePartyFields(188),
			veterinarianId: 1,
			appointmentReason: "ตรวจประเมินช่องปากและหินปูนก่อนนัดขูดหินปูน",
			bookingChannel: "COUNTER",
			bookingStatus: "PENDING_CONFIRMATION",
			confirmationStatus: "PENDING",
			noShowNotes: null,
			internalNotes: null,
			services: [
				{
					serviceCatalogId: 10,
					serviceNameSnapshot: "ขูดหินปูนและตรวจช่องปาก (วางยาสลบ)",
					durationMinutes: 45,
				},
			],
			linkedQueueEntryId: null,
			linkedQueueNumber: null,
		},
		{
			appointmentId: 104,
			appointmentNumber: "APT-202612-AA0104",
			appointmentType: "FOLLOW_UP",
			scheduledStartAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 30),
			scheduledEndAt: buildBangkokIsoDateTime(todayIso, 9 * 60),
			...buildQueuePartyFields(184),
			veterinarianId: 1,
			appointmentReason: "ติดตามอาการหลังทำแผลและดูการกินอาหาร",
			bookingChannel: "LINE_OA",
			bookingStatus: "NO_SHOW",
			confirmationStatus: "CONFIRMED",
			noShowNotes: "โทรติดตาม 2 ครั้งไม่รับสาย เกินเวลานัด 45 นาที",
			internalNotes: null,
			services: [
				{
					serviceCatalogId: 6,
					serviceNameSnapshot: "ตรวจติดตามอาการหลังรักษา / ดูแผล",
					durationMinutes: 30,
				},
			],
			linkedQueueEntryId: null,
			linkedQueueNumber: null,
		},
	];
}

function buildSeedQueueEntries(
	todayIso: string,
	todayAppointments: readonly QueueTodayAppointmentDto[],
): QueueEntryDto[] {
	const apt101 = todayAppointments[0];
	const otis = getRealSeedParty(178);
	const lucky = getRealSeedParty(192);
	const luffy = getRealSeedParty(194);
	const ole = getRealSeedParty(180);

	const arrived1 = buildBangkokIsoDateTime(todayIso, 9 * 60 + 18);
	const arrived2 = buildBangkokIsoDateTime(todayIso, 9 * 60 + 25);
	const started2 = buildBangkokIsoDateTime(todayIso, 9 * 60 + 32);
	const arrived3 = buildBangkokIsoDateTime(todayIso, 8 * 60 + 50);
	const started3 = buildBangkokIsoDateTime(todayIso, 9 * 60 + 5);
	const arrived4 = buildBangkokIsoDateTime(todayIso, 8 * 60 + 10);
	const started4 = buildBangkokIsoDateTime(todayIso, 8 * 60 + 20);
	const completed4 = buildBangkokIsoDateTime(todayIso, 8 * 60 + 48);
	const arrived5 = buildBangkokIsoDateTime(todayIso, 9 * 60 + 40);

	return [
		{
			queueEntryId: 1,
			queueDate: todayIso,
			queueNumber: "Q-001",
			sequenceNumber: 1,
			entryType: "APPOINTMENT",
			appointmentSummary: {
				appointmentId: apt101.appointmentId,
				appointmentNumber: apt101.appointmentNumber,
				appointmentType: apt101.appointmentType,
				scheduledStartAt: apt101.scheduledStartAt,
				scheduledEndAt: apt101.scheduledEndAt,
				bookingChannel: apt101.bookingChannel,
				internalNotes: apt101.internalNotes,
				services: apt101.services,
			},
			ownerId: apt101.ownerId,
			ownerCode: apt101.ownerCode,
			ownerName: apt101.ownerName,
			ownerPhone: apt101.ownerPhone,
			ownerIsJuristic: false,
			petId: apt101.petId,
			petCode: apt101.petCode,
			petName: apt101.petName,
			speciesName: apt101.speciesName,
			speciesGroup: apt101.speciesGroup,
			breedName: apt101.breedName,
			petStatus: apt101.petStatus,
			petDemographics: apt101.petDemographics,
			clinicalSafety: apt101.clinicalSafety,
			registrationCompleteness: "COMPLETE",
			veterinarianId: 1,
			priorityLevel: "NORMAL",
			visitReason: apt101.appointmentReason,
			queueStatus: "WAITING",
			arrivedAt: arrived1,
			serviceStartedAt: null,
			completedAt: null,
			notes: "อดอาหารมาครบ 10 ชั่วโมง พร้อมเจาะเลือด",
			cancellationReason: null,
			linkedEncounter: null,
			createdAt: arrived1,
			updatedAt: arrived1,
		},
		{
			queueEntryId: 2,
			queueDate: todayIso,
			queueNumber: "Q-002",
			sequenceNumber: 2,
			entryType: "WALK_IN",
			appointmentSummary: null,
			ownerId: otis.ownerId,
			ownerCode: otis.ownerCode,
			ownerName: otis.ownerName,
			ownerPhone: otis.ownerPhone,
			ownerIsJuristic: otis.ownerIsJuristic,
			petId: otis.petId,
			petCode: otis.petCode,
			petName: otis.petName,
			speciesName: otis.speciesName,
			speciesGroup: otis.speciesGroup,
			breedName: otis.breedName,
			petStatus: otis.petStatus,
			petDemographics: otis.petDemographics,
			clinicalSafety: otis.clinicalSafety,
			registrationCompleteness: "COMPLETE",
			veterinarianId: 1,
			priorityLevel: "EMERGENCY",
			visitReason: "ถูกรถเฉี่ยว มีแผลถลอกและหายใจเร็ว",
			queueStatus: "IN_SERVICE",
			arrivedAt: arrived2,
			serviceStartedAt: started2,
			completedAt: null,
			notes: "รับเข้าห้องฉุกเฉินทันที เจ้าของลงทะเบียนข้อมูลครบถ้วนแล้ว",
			cancellationReason: null,
			linkedEncounter: {
				encounterId: 2,
				encounterNumber: "ENC-202612-WK0002",
				encounterStatus: "IN_PROGRESS",
				startedAt: started2,
				closedAt: null,
			},
			createdAt: arrived2,
			updatedAt: started2,
		},
		{
			queueEntryId: 3,
			queueDate: todayIso,
			queueNumber: "Q-003",
			sequenceNumber: 3,
			entryType: "WALK_IN",
			appointmentSummary: null,
			ownerId: lucky.ownerId,
			ownerCode: lucky.ownerCode,
			ownerName: lucky.ownerName,
			ownerPhone: lucky.ownerPhone,
			ownerIsJuristic: lucky.ownerIsJuristic,
			petId: lucky.petId,
			petCode: lucky.petCode,
			petName: lucky.petName,
			speciesName: lucky.speciesName,
			speciesGroup: lucky.speciesGroup,
			breedName: lucky.breedName,
			petStatus: lucky.petStatus,
			petDemographics: lucky.petDemographics,
			clinicalSafety: lucky.clinicalSafety,
			registrationCompleteness: "COMPLETE",
			veterinarianId: 1,
			priorityLevel: "URGENT",
			visitReason: "อาเจียน 3 ครั้งและซึมไม่ทานอาหารตั้งแต่เมื่อคืน",
			queueStatus: "ON_HOLD",
			arrivedAt: arrived3,
			serviceStartedAt: started3,
			completedAt: null,
			notes: "รอผลตรวจเลือดและเอกซเรย์ช่องท้อง",
			cancellationReason: null,
			linkedEncounter: {
				encounterId: 3,
				encounterNumber: "ENC-202612-WK0003",
				encounterStatus: "WAITING_RESULTS",
				startedAt: started3,
				closedAt: null,
			},
			createdAt: arrived3,
			updatedAt: started3,
		},
		{
			queueEntryId: 4,
			queueDate: todayIso,
			queueNumber: "Q-004",
			sequenceNumber: 4,
			entryType: "WALK_IN",
			appointmentSummary: null,
			ownerId: luffy.ownerId,
			ownerCode: luffy.ownerCode,
			ownerName: luffy.ownerName,
			ownerPhone: luffy.ownerPhone,
			ownerIsJuristic: luffy.ownerIsJuristic,
			petId: luffy.petId,
			petCode: luffy.petCode,
			petName: luffy.petName,
			speciesName: luffy.speciesName,
			speciesGroup: luffy.speciesGroup,
			breedName: luffy.breedName,
			petStatus: luffy.petStatus,
			petDemographics: luffy.petDemographics,
			clinicalSafety: luffy.clinicalSafety,
			registrationCompleteness: "COMPLETE",
			veterinarianId: 1,
			priorityLevel: "NORMAL",
			visitReason: "ตรวจสุขภาพทั่วไปและตัดแต่งเล็บ",
			queueStatus: "COMPLETED",
			arrivedAt: arrived4,
			serviceStartedAt: started4,
			completedAt: completed4,
			notes: null,
			cancellationReason: null,
			linkedEncounter: {
				encounterId: 4,
				encounterNumber: "ENC-202612-WK0004",
				encounterStatus: "CLOSED",
				startedAt: started4,
				closedAt: completed4,
			},
			createdAt: arrived4,
			updatedAt: completed4,
		},
		{
			queueEntryId: 5,
			queueDate: todayIso,
			queueNumber: "Q-005",
			sequenceNumber: 5,
			entryType: "WALK_IN",
			appointmentSummary: null,
			ownerId: ole.ownerId,
			ownerCode: ole.ownerCode,
			ownerName: ole.ownerName,
			ownerPhone: ole.ownerPhone,
			ownerIsJuristic: ole.ownerIsJuristic,
			petId: ole.petId,
			petCode: ole.petCode,
			petName: ole.petName,
			speciesName: ole.speciesName,
			speciesGroup: ole.speciesGroup,
			breedName: ole.breedName,
			petStatus: ole.petStatus,
			petDemographics: ole.petDemographics,
			clinicalSafety: ole.clinicalSafety,
			registrationCompleteness: "COMPLETE",
			veterinarianId: null,
			priorityLevel: "NORMAL",
			visitReason: "คันหูและสะบัดหัวบ่อย 2 วัน",
			queueStatus: "WAITING",
			arrivedAt: arrived5,
			serviceStartedAt: null,
			completedAt: null,
			notes: null,
			cancellationReason: null,
			linkedEncounter: null,
			createdAt: arrived5,
			updatedAt: arrived5,
		},
	];
}

function buildSeedEmergencyClients(): QueueEmergencyClientRecordDto[] {
	return [];
}

export function createInitialQueueBoardData(): QueueBoardResponse {
	const todayIso = getTodayBangkokIsoDate();
	const todayAppointments = buildSeedTodayAppointments(todayIso);
	const queueEntries = buildSeedQueueEntries(todayIso, todayAppointments);
	const emergencyClients = buildSeedEmergencyClients();

	return {
		referenceTodayIso: todayIso,
		vets: [...SEED_QUEUE_VETS],
		queueEntries,
		todayAppointments,
		emergencyClients,
	};
}
