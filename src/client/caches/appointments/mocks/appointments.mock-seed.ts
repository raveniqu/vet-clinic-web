import { SEED_CORE_SERVICE_CATALOGS } from "#/client/caches/core/mocks/core.mock-seed";
import {
	OWNER_ACTOR_DISPLAY_NAME,
	SEED_OWNER_EMPLOYEE,
} from "#/client/caches/employees/mocks/employees.mock-seed";
import { getRealSeedParty } from "#/client/caches/shared/real-parties.mock-seed";
import {
	addDaysToIsoDate,
	buildBangkokIsoDateTime,
} from "#/client/shared/helpers/bangkok-time.helper";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type {
	AppointmentBookingChannelDto,
	AppointmentBookingStatusDto,
	AppointmentConfirmationStatusDto,
	AppointmentTypeDto,
} from "#/shared/schemas/appointments/appointment-enums.schema";
import type {
	AppointmentBoardResponse,
	AppointmentItemDto,
	AppointmentReminderItemDto,
	AppointmentServiceSnapshotDto,
	RecallFollowUpItemDto,
	RecallVaccinePlanItemDto,
	VeterinarianScheduleExceptionDto,
} from "#/shared/schemas/appointments/appointment-responses.schema";
import type { CoreSpeciesGroupDto } from "#/shared/schemas/core/core-enums.schema";
import type {
	PetStatusDto,
	PetTemperamentDto,
} from "#/shared/schemas/pets/pet-enums.schema";

export const APPOINTMENT_MOCK_STAFF_ACTOR_NAME = OWNER_ACTOR_DISPLAY_NAME;
export const DEFAULT_OWNER_VET_ID = SEED_OWNER_EMPLOYEE.employeeId;

interface SeedPartyProfile {
	ownerId: number;
	ownerCode: string;
	ownerName: string;
	ownerPhone: string;
	ownerLineId: string | null;
	ownerEmail: string | null;
	ownerAppointmentConsent: boolean;
	petId: number;
	petCode: string;
	petName: string;
	speciesName: string;
	speciesGroup: CoreSpeciesGroupDto;
	breedName: string;
	petAgeLabel: string;
	petStatus: PetStatusDto;
	petTemperament: PetTemperamentDto;
}

/**
 * Synthetic deceased pet kept strictly for the cancelled historical vaccine plan
 * so active real DB pets are never mislabeled as DECEASED.
 */
const DECEASED_HISTORICAL_PARTY_PROFILE: SeedPartyProfile = {
	ownerId: 106,
	ownerCode: "OWN-202609-PK0106",
	ownerName: "นางสาวแป้ง กัลยา",
	ownerPhone: "0841937652",
	ownerLineId: null,
	ownerEmail: null,
	ownerAppointmentConsent: false,
	petId: 209,
	petCode: "PET-202405-KE0209",
	petName: "เจ้าแก่",
	speciesName: "สุนัข",
	speciesGroup: "CANINE",
	breedName: "ชิวาวา",
	petAgeLabel: "14 ปี",
	petStatus: "DECEASED",
	petTemperament: "DOCILE",
};

function resolveSeedParty(petId: number): SeedPartyProfile {
	if (petId === DECEASED_HISTORICAL_PARTY_PROFILE.petId) {
		return DECEASED_HISTORICAL_PARTY_PROFILE;
	}
	return getRealSeedParty(petId);
}

function getSeedPartyFields(petId: number) {
	const party = resolveSeedParty(petId);
	return {
		petId: party.petId,
		petCode: party.petCode,
		petName: party.petName,
		speciesName: party.speciesName,
		speciesGroup: party.speciesGroup,
		breedName: party.breedName,
		petStatus: party.petStatus,
		ownerId: party.ownerId,
		ownerName: party.ownerName,
		ownerPhone: party.ownerPhone,
		ownerAppointmentConsent: party.ownerAppointmentConsent,
	};
}

function buildServiceSnapshot(
	serviceCatalogId: number,
	durationOverride?: number,
	notesOverride?: string | null,
): AppointmentServiceSnapshotDto {
	const catalog =
		SEED_CORE_SERVICE_CATALOGS.find(
			(item) => item.serviceCatalogId === serviceCatalogId,
		) ?? SEED_CORE_SERVICE_CATALOGS[0];

	return {
		serviceCatalogId: catalog.serviceCatalogId,
		serviceNameSnapshot: catalog.serviceName,
		durationMinutes: durationOverride ?? catalog.defaultDurationMinutes,
		notes: notesOverride ?? null,
	};
}

function createSeedAppointment(params: {
	appointmentId: number;
	appointmentNumber: string;
	petId: number;
	appointmentType: AppointmentTypeDto;
	appointmentDate: string;
	startMinute: number;
	endMinute: number;
	veterinarianId: number | null;
	appointmentReason: string;
	bookingChannel: AppointmentBookingChannelDto;
	bookingStatus: AppointmentBookingStatusDto;
	confirmationStatus: AppointmentConfirmationStatusDto;
	services: readonly AppointmentServiceSnapshotDto[];
	internalNotes?: string | null;
	noShowNotes?: string | null;
	cancellationReason?: string | null;
	linkedQueueEntryId?: number | null;
	linkedQueueNumber?: string | null;
	linkedFollowUpId?: number | null;
	linkedVaccinePlanId?: number | null;
	createdDayOffset?: number;
}): AppointmentItemDto {
	const party = resolveSeedParty(params.petId);
	const createdIsoDate = addDaysToIsoDate(
		params.appointmentDate,
		params.createdDayOffset ?? -2,
	);
	const createdAt = buildBangkokIsoDateTime(createdIsoDate, 10 * 60);
	const confirmedAt =
		params.confirmationStatus === "CONFIRMED"
			? buildBangkokIsoDateTime(createdIsoDate, 14 * 60)
			: null;

	return {
		appointmentId: params.appointmentId,
		appointmentNumber: params.appointmentNumber,
		rescheduledFromAppointmentId: null,
		rescheduledFromAppointmentNumber: null,
		rescheduledToAppointmentId: null,
		rescheduledToAppointmentNumber: null,
		ownerId: party.ownerId,
		ownerCode: party.ownerCode,
		ownerName: party.ownerName,
		ownerPhone: party.ownerPhone,
		ownerLineId: party.ownerLineId,
		ownerEmail: party.ownerEmail,
		ownerAppointmentConsent: party.ownerAppointmentConsent,
		petId: party.petId,
		petCode: party.petCode,
		petName: party.petName,
		speciesName: party.speciesName,
		speciesGroup: party.speciesGroup,
		breedName: party.breedName,
		petAgeLabel: party.petAgeLabel,
		petStatus: party.petStatus,
		petTemperament: party.petTemperament,
		appointmentType: params.appointmentType,
		appointmentDate: params.appointmentDate,
		scheduledStartAt: buildBangkokIsoDateTime(
			params.appointmentDate,
			params.startMinute,
		),
		scheduledEndAt: buildBangkokIsoDateTime(
			params.appointmentDate,
			params.endMinute,
		),
		veterinarianId: params.veterinarianId,
		appointmentReason: params.appointmentReason,
		bookingChannel: params.bookingChannel,
		bookingStatus: params.bookingStatus,
		internalNotes: params.internalNotes ?? null,
		confirmationStatus: params.confirmationStatus,
		confirmedAt,
		cancellationType:
			params.bookingStatus === "CANCELLED" ? "OWNER_REQUEST" : null,
		cancellationReason: params.cancellationReason ?? null,
		cancelledAt:
			params.bookingStatus === "CANCELLED"
				? buildBangkokIsoDateTime(params.appointmentDate, 8 * 60)
				: null,
		cancelledByName:
			params.bookingStatus === "CANCELLED"
				? APPOINTMENT_MOCK_STAFF_ACTOR_NAME
				: null,
		noShowMarkedAt:
			params.bookingStatus === "NO_SHOW"
				? buildBangkokIsoDateTime(params.appointmentDate, params.endMinute + 15)
				: null,
		noShowNotes: params.noShowNotes ?? null,
		services: [...params.services],
		linkedQueueEntryId: params.linkedQueueEntryId ?? null,
		linkedQueueNumber: params.linkedQueueNumber ?? null,
		linkedFollowUpId: params.linkedFollowUpId ?? null,
		linkedVaccinePlanId: params.linkedVaccinePlanId ?? null,
		createdAt,
		updatedAt: createdAt,
	};
}

function buildSeedScheduleExceptions(
	todayIso: string,
): VeterinarianScheduleExceptionDto[] {
	const tomorrowIso = addDaysToIsoDate(todayIso, 1);
	const inTwoDaysIso = addDaysToIsoDate(todayIso, 2);
	const inThreeDaysIso = addDaysToIsoDate(todayIso, 3);
	const inFourDaysIso = addDaysToIsoDate(todayIso, 4);

	return [
		{
			scheduleExceptionId: 1,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			exceptionType: "BREAK",
			exceptionDate: todayIso,
			startAt: buildBangkokIsoDateTime(todayIso, 12 * 60),
			endAt: buildBangkokIsoDateTime(todayIso, 13 * 60),
			reason: "พักรับประทานอาหารกลางวัน",
			status: "ACTIVE",
			createdAt: buildBangkokIsoDateTime(todayIso, 8 * 60),
			updatedAt: buildBangkokIsoDateTime(todayIso, 8 * 60),
		},
		{
			scheduleExceptionId: 2,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			exceptionType: "SURGERY_BLOCK",
			exceptionDate: todayIso,
			startAt: buildBangkokIsoDateTime(todayIso, 14 * 60),
			endAt: buildBangkokIsoDateTime(todayIso, 16 * 60),
			reason: "กันเวลาผ่าตัดทำหมันสุนัขใหญ่ (น้องเล่าปี่)",
			status: "ACTIVE",
			createdAt: buildBangkokIsoDateTime(todayIso, 8 * 60),
			updatedAt: buildBangkokIsoDateTime(todayIso, 8 * 60),
		},
		{
			scheduleExceptionId: 3,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			exceptionType: "EMERGENCY_BUFFER",
			exceptionDate: todayIso,
			startAt: buildBangkokIsoDateTime(todayIso, 18 * 60 + 30),
			endAt: buildBangkokIsoDateTime(todayIso, 19 * 60 + 30),
			reason: "สำรองช่วงเวลาฉุกเฉินและอ่านผลแล็บ",
			status: "ACTIVE",
			createdAt: buildBangkokIsoDateTime(todayIso, 8 * 60),
			updatedAt: buildBangkokIsoDateTime(todayIso, 8 * 60),
		},
		{
			scheduleExceptionId: 4,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			exceptionType: "EXTRA_OPEN_SLOT",
			exceptionDate: tomorrowIso,
			startAt: buildBangkokIsoDateTime(tomorrowIso, 9 * 60),
			endAt: buildBangkokIsoDateTime(tomorrowIso, 10 * 60),
			reason: "เปิดรับนัดตรวจติดตามแผลผ่าตัดรอบเช้าพิเศษ",
			status: "ACTIVE",
			createdAt: buildBangkokIsoDateTime(todayIso, 8 * 60),
			updatedAt: buildBangkokIsoDateTime(todayIso, 8 * 60),
		},
		{
			scheduleExceptionId: 5,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			exceptionType: "NO_BOOKING_SLOT",
			exceptionDate: inThreeDaysIso,
			startAt: buildBangkokIsoDateTime(inThreeDaysIso, 14 * 60),
			endAt: buildBangkokIsoDateTime(inThreeDaysIso, 16 * 60),
			reason: "ประชุมคณะกรรมการสัตวแพทย์และอบรมมาตรฐานห้องแล็บ",
			status: "ACTIVE",
			createdAt: buildBangkokIsoDateTime(todayIso, 8 * 30),
			updatedAt: buildBangkokIsoDateTime(todayIso, 8 * 30),
		},
		{
			scheduleExceptionId: 6,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			exceptionType: "SURGERY_BLOCK",
			exceptionDate: inTwoDaysIso,
			startAt: buildBangkokIsoDateTime(inTwoDaysIso, 16 * 60 + 30),
			endAt: buildBangkokIsoDateTime(inTwoDaysIso, 18 * 60),
			reason: "กันเวลาศัลยกรรมและทำฟันสัตว์เลี้ยงพิเศษ",
			status: "ACTIVE",
			createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60),
			updatedAt: buildBangkokIsoDateTime(todayIso, 9 * 60),
		},
		{
			scheduleExceptionId: 7,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			exceptionType: "BREAK",
			exceptionDate: inFourDaysIso,
			startAt: buildBangkokIsoDateTime(inFourDaysIso, 12 * 60),
			endAt: buildBangkokIsoDateTime(inFourDaysIso, 13 * 60),
			reason: "ยกเลิกช่วงพักพิเศษ (เปิดรับนัดปกติ)",
			status: "CANCELLED",
			createdAt: buildBangkokIsoDateTime(
				addDaysToIsoDate(todayIso, -1),
				15 * 60,
			),
			updatedAt: buildBangkokIsoDateTime(todayIso, 8 * 60),
		},
	];
}

function buildSeedAppointments(todayIso: string): AppointmentItemDto[] {
	const tomorrowIso = addDaysToIsoDate(todayIso, 1);
	const inTwoDaysIso = addDaysToIsoDate(todayIso, 2);
	const inThreeDaysIso = addDaysToIsoDate(todayIso, 3);
	const inFiveDaysIso = addDaysToIsoDate(todayIso, 5);
	const yesterdayIso = addDaysToIsoDate(todayIso, -1);

	return [
		createSeedAppointment({
			appointmentId: 101,
			appointmentNumber: "APT-202612-AA0101",
			petId: 179, // มะลิ (ชิวาวา) — checked-in Q-001
			appointmentType: "HEALTH_CHECK",
			appointmentDate: todayIso,
			startMinute: 9 * 60 + 30,
			endMinute: 10 * 60,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			appointmentReason: "ตรวจสุขภาพประจำปีและตรวจเลือดคัดกรอง",
			bookingChannel: "LINE_OA",
			bookingStatus: "CHECKED_IN",
			confirmationStatus: "CONFIRMED",
			internalNotes: "เจ้าของแจ้งว่าอดอาหารมาตั้งแต่ 22:00 น.",
			services: [
				buildServiceSnapshot(5, 20, "เจาะเลือดตรวจ CBC + เคมีตับไตหลังอดอาหาร"),
				buildServiceSnapshot(12, 10, "ลูกค้าต้องการรับใบรับรองฉบับภาษาอังกฤษ"),
			],
			linkedQueueEntryId: 1,
			linkedQueueNumber: "Q-001",
		}),
		createSeedAppointment({
			appointmentId: 102,
			appointmentNumber: "APT-202612-AA0102",
			petId: 177, // ไมโล (แมว)
			appointmentType: "VACCINATION",
			appointmentDate: todayIso,
			startMinute: 10 * 60 + 30,
			endMinute: 11 * 60,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			appointmentReason: "ฉีดวัคซีนรวมแมวประจำปี",
			bookingChannel: "PHONE",
			bookingStatus: "CONFIRMED",
			confirmationStatus: "CONFIRMED",
			internalNotes: "แมวตื่นกลัวเสียงดัง โปรดเตรียมห้องตรวจเงียบ",
			services: [buildServiceSnapshot(4, 30)],
		}),
		createSeedAppointment({
			appointmentId: 103,
			appointmentNumber: "APT-202612-AA0103",
			petId: 188, // ไข่เจียว (แมว)
			appointmentType: "DENTAL",
			appointmentDate: todayIso,
			startMinute: 13 * 60,
			endMinute: 13 * 60 + 45,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			appointmentReason: "ตรวจประเมินช่องปากและหินปูนก่อนนัดขูดหินปูน",
			bookingChannel: "COUNTER",
			bookingStatus: "PENDING_CONFIRMATION",
			confirmationStatus: "PENDING",
			services: [buildServiceSnapshot(10, 45)],
		}),
		createSeedAppointment({
			appointmentId: 104,
			appointmentNumber: "APT-202612-AA0104",
			petId: 184, // เรียม (แมว)
			appointmentType: "FOLLOW_UP",
			appointmentDate: todayIso,
			startMinute: 8 * 60 + 30,
			endMinute: 9 * 60,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			appointmentReason: "ติดตามอาการหลังทำแผลและดูการกินอาหาร",
			bookingChannel: "LINE_OA",
			bookingStatus: "NO_SHOW",
			confirmationStatus: "CONFIRMED",
			noShowNotes: "โทรติดตาม 2 ครั้งไม่รับสาย เกินเวลานัด 45 นาที",
			services: [buildServiceSnapshot(6, 30)],
		}),
		createSeedAppointment({
			appointmentId: 105,
			appointmentNumber: "APT-202612-VC0105",
			petId: 182, // โซเฟีย (แมว, บริษัท เพ็ทแคร์ พาร์ค จำกัด)
			appointmentType: "VACCINATION",
			appointmentDate: todayIso,
			startMinute: 11 * 60,
			endMinute: 11 * 60 + 30,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			appointmentReason: "ฉีดวัคซีนรวมแมวเข็มกระตุ้นที่ 2",
			bookingChannel: "LINE_OA",
			bookingStatus: "CONFIRMED",
			confirmationStatus: "CONFIRMED",
			services: [buildServiceSnapshot(4, 30)],
			linkedVaccinePlanId: 1,
		}),
		createSeedAppointment({
			appointmentId: 106,
			appointmentNumber: "APT-202612-SX0106",
			petId: 193, // เล่าปี่ (สุนัข, มูลนิธิรักษ์สัตว์สี่ขา)
			appointmentType: "SURGERY",
			appointmentDate: todayIso,
			startMinute: 14 * 60,
			endMinute: 15 * 60 + 30,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			appointmentReason: "ผ่าตัดตรวจประเมินและตัดก้อนเนื้อ (ช่วงกันเวลาผ่าตัด)",
			bookingChannel: "COUNTER",
			bookingStatus: "CONFIRMED",
			confirmationStatus: "CONFIRMED",
			internalNotes: "งดน้ำงดอาหารล่วงหน้า 8 ชั่วโมง",
			services: [buildServiceSnapshot(9, 90)],
		}),
		createSeedAppointment({
			appointmentId: 107,
			appointmentNumber: "APT-202612-RK0107",
			petId: 185, // โคโค่ (สุนัข AGGRESSIVE)
			appointmentType: "CONSULTATION",
			appointmentDate: todayIso,
			startMinute: 16 * 60 + 30,
			endMinute: 17 * 60,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			appointmentReason: "ตรวจแผลผิวหนังและอาการคันบริเวณขาหลัง",
			bookingChannel: "PHONE",
			bookingStatus: "PENDING_CONFIRMATION",
			confirmationStatus: "NO_RESPONSE",
			internalNotes: "สัตว์ดุ ต้องเตรียมตะกร้อครอบปาก",
			services: [buildServiceSnapshot(1, 30)],
		}),
		createSeedAppointment({
			appointmentId: 108,
			appointmentNumber: "APT-202612-UN0108",
			petId: 189, // ตาหวาน (แมว)
			appointmentType: "HEALTH_CHECK",
			appointmentDate: todayIso,
			startMinute: 10 * 60,
			endMinute: 10 * 60 + 30,
			veterinarianId: null,
			appointmentReason: "ตรวจสุขภาพทั่วไป (ยังไม่ระบุสัตวแพทย์)",
			bookingChannel: "LINE_OA",
			bookingStatus: "PENDING_CONFIRMATION",
			confirmationStatus: "PENDING",
			services: [buildServiceSnapshot(5, 30)],
		}),
		createSeedAppointment({
			appointmentId: 109,
			appointmentNumber: "APT-202612-UN0109",
			petId: 190, // เศรษฐี (แมว)
			appointmentType: "CONSULTATION",
			appointmentDate: todayIso,
			startMinute: 17 * 60,
			endMinute: 17 * 60 + 30,
			veterinarianId: null,
			appointmentReason: "ตรวจสุขภาพทั่วไปและตัดแต่งปลายเล็บ",
			bookingChannel: "PHONE",
			bookingStatus: "CONFIRMED",
			confirmationStatus: "CONFIRMED",
			services: [buildServiceSnapshot(1, 30)],
		}),
		createSeedAppointment({
			appointmentId: 110,
			appointmentNumber: "APT-202612-LV0110",
			petId: 182, // โซเฟีย (แมว)
			appointmentType: "FOLLOW_UP",
			appointmentDate: tomorrowIso,
			startMinute: 14 * 60,
			endMinute: 14 * 60 + 30,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			appointmentReason: "ตรวจติดตามหลังฉีดวัคซีน (ตรงช่วงหมอสมศักดิ์ลากิจช่วงบ่าย)",
			bookingChannel: "COUNTER",
			bookingStatus: "CONFIRMED",
			confirmationStatus: "CONFIRMED",
			services: [buildServiceSnapshot(6, 30)],
			linkedFollowUpId: 1,
		}),
		createSeedAppointment({
			appointmentId: 111,
			appointmentNumber: "APT-202612-EX0111",
			petId: 185, // โคโค่ (สุนัข)
			appointmentType: "MEDICAL_TREATMENT",
			appointmentDate: inThreeDaysIso,
			startMinute: 14 * 60 + 30,
			endMinute: 15 * 60,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			appointmentReason: "ฉีดยาต่อเนื่องรักษาผิวหนัง (ตรงช่วงบล็อกประชุม)",
			bookingChannel: "PHONE",
			bookingStatus: "CONFIRMED",
			confirmationStatus: "CONFIRMED",
			services: [buildServiceSnapshot(7, 30)],
		}),
		createSeedAppointment({
			appointmentId: 112,
			appointmentNumber: "APT-202612-CL0112",
			petId: 179, // มะลิ (สุนัข)
			appointmentType: "DIAGNOSTIC",
			appointmentDate: inFiveDaysIso,
			startMinute: 10 * 60,
			endMinute: 10 * 60 + 45,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			appointmentReason: "ติดตามผลเอกซเรย์ช่องอก (ตรงวันปิดคลินิกบำรุงรักษา)",
			bookingChannel: "LINE_OA",
			bookingStatus: "CONFIRMED",
			confirmationStatus: "CONFIRMED",
			services: [buildServiceSnapshot(14, 45)],
		}),
		createSeedAppointment({
			appointmentId: 113,
			appointmentNumber: "APT-202612-WK0113",
			petId: 177, // ไมโล (แมว)
			appointmentType: "CONSULTATION",
			appointmentDate: inTwoDaysIso,
			startMinute: 11 * 60,
			endMinute: 11 * 60 + 30,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			appointmentReason: "ตรวจอาการเบื่ออาหารและชั่งน้ำหนักติดตาม",
			bookingChannel: "COUNTER",
			bookingStatus: "CONFIRMED",
			confirmationStatus: "CONFIRMED",
			services: [buildServiceSnapshot(1, 30)],
		}),
		createSeedAppointment({
			appointmentId: 114,
			appointmentNumber: "APT-202612-HS0114",
			petId: 188, // ไข่เจียว (แมว)
			appointmentType: "HEALTH_CHECK",
			appointmentDate: yesterdayIso,
			startMinute: 15 * 60,
			endMinute: 15 * 60 + 30,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			appointmentReason: "ตรวจร่างกายเตรียมความพร้อมก่อนขูดหินปูน",
			bookingChannel: "COUNTER",
			bookingStatus: "COMPLETED",
			confirmationStatus: "CONFIRMED",
			services: [buildServiceSnapshot(5, 30)],
		}),
	];
}

function buildSeedReminders(todayIso: string): AppointmentReminderItemDto[] {
	const sofia = resolveSeedParty(182);
	const coco = resolveSeedParty(185);

	return [
		{
			reminderId: 1,
			appointmentId: 105,
			ownerId: sofia.ownerId,
			reminderType: "BEFORE_APPOINTMENT",
			channel: "LINE_OA",
			recipient: `${sofia.ownerName} (น้อง${sofia.petName})`,
			messageContent: `แจ้งเตือนนัดหมายฉีดวัคซีนน้อง${sofia.petName} วันนี้เวลา 11:00 น. กับ น.สพ. สมศักดิ์ ใจดี`,
			scheduledAt: buildBangkokIsoDateTime(
				addDaysToIsoDate(todayIso, -1),
				17 * 60,
			),
			sentAt: buildBangkokIsoDateTime(
				addDaysToIsoDate(todayIso, -1),
				17 * 60 + 2,
			),
			deliveryStatus: "DELIVERED",
			sentByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
			lastError: null,
			createdAt: buildBangkokIsoDateTime(
				addDaysToIsoDate(todayIso, -1),
				17 * 60,
			),
		},
		{
			reminderId: 2,
			appointmentId: 107,
			ownerId: coco.ownerId,
			reminderType: "CONFIRMATION_FOLLOW_UP",
			channel: "LINE_OA",
			recipient: `${coco.ownerName} (น้อง${coco.petName})`,
			messageContent: `แจ้งเตือนนัดหมายตรวจสุขภาพน้อง${coco.petName}`,
			scheduledAt: buildBangkokIsoDateTime(todayIso, 9 * 60),
			sentAt: null,
			deliveryStatus: "PENDING",
			sentByName: null,
			lastError: null,
			createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60),
		},
		{
			reminderId: 3,
			appointmentId: 110,
			ownerId: sofia.ownerId,
			reminderType: "BEFORE_APPOINTMENT",
			channel: "LINE_OA",
			recipient: `${sofia.ownerName} (น้อง${sofia.petName})`,
			messageContent: `แจ้งเตือนนัดตรวจติดตามหลังฉีดวัคซีนน้อง${sofia.petName} วันพรุ่งนี้เวลา 14:00 น. กับ น.สพ. สมศักดิ์ ใจดี`,
			scheduledAt: buildBangkokIsoDateTime(
				addDaysToIsoDate(todayIso, 1),
				9 * 60,
			),
			sentAt: null,
			deliveryStatus: "PENDING",
			sentByName: null,
			lastError: null,
			createdAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 30),
		},
	];
}

function buildSeedFollowUps(todayIso: string): RecallFollowUpItemDto[] {
	const yesterdayIso = addDaysToIsoDate(todayIso, -1);
	const tomorrowIso = addDaysToIsoDate(todayIso, 1);

	return [
		{
			...getSeedPartyFields(182), // โซเฟีย
			followUpId: 1,
			encounterId: 12,
			encounterNumber: "ENC-202612-OP0012",
			veterinarianId: DEFAULT_OWNER_VET_ID,
			followUpType: "VACCINE_NEXT",
			recommendedDate: tomorrowIso,
			reason: "ติดตามอาการหลังฉีดวัคซีนเข็มกระตุ้น",
			linkedAppointmentId: 110,
			linkedAppointmentNumber: "APT-202612-LV0110",
			status: "SCHEDULED",
			contactLogNotes: "ลงนัดติดตามอาการเรียบร้อยแล้ว",
			createdByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
			createdAt: buildBangkokIsoDateTime(yesterdayIso, 16 * 60),
		},
		{
			...getSeedPartyFields(185), // โคโค่
			followUpId: 2,
			encounterId: 7,
			encounterNumber: "ENC-202612-OP0007",
			veterinarianId: DEFAULT_OWNER_VET_ID,
			followUpType: "LAB_RECHECK",
			recommendedDate: yesterdayIso,
			reason: "นัดฟังผลตรวจผิวหนังและประเมินค่าตับหลังเริ่มยารักษา (เลยกำหนด 1 วัน)",
			linkedAppointmentId: null,
			linkedAppointmentNumber: null,
			status: "PENDING",
			contactLogNotes: "โทรแจ้งผลเบื้องต้นแล้ว รอเจ้าของแจ้งวันสะดวกพาสุนัขเข้ามาตรวจซ้ำ",
			createdByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
			createdAt: buildBangkokIsoDateTime(
				addDaysToIsoDate(todayIso, -4),
				15 * 60,
			),
		},
		{
			...getSeedPartyFields(190), // เศรษฐี
			followUpId: 3,
			encounterId: 14,
			encounterNumber: "ENC-202612-OP0014",
			veterinarianId: DEFAULT_OWNER_VET_ID,
			followUpType: "PHONE_CHECK",
			recommendedDate: todayIso,
			reason: "โทรสอบถามอาการหายใจและปริมาณการกินอาหารหลังรับยา 3 วัน",
			linkedAppointmentId: null,
			linkedAppointmentNumber: null,
			status: "PENDING",
			contactLogNotes: null,
			createdByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
			createdAt: buildBangkokIsoDateTime(
				addDaysToIsoDate(todayIso, -3),
				17 * 60,
			),
		},
		{
			...getSeedPartyFields(177), // ไมโล (แมว)
			followUpId: 4,
			encounterId: 16,
			encounterNumber: "ENC-202612-OP0016",
			veterinarianId: DEFAULT_OWNER_VET_ID,
			followUpType: "RECHECK",
			recommendedDate: tomorrowIso,
			reason: "ตรวจซ้ำอาการเบื่ออาหารและประเมินการตอบสนองต่อยา",
			linkedAppointmentId: null,
			linkedAppointmentNumber: null,
			status: "PENDING",
			contactLogNotes: null,
			createdByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
			createdAt: buildBangkokIsoDateTime(yesterdayIso, 11 * 60),
		},
		{
			...getSeedPartyFields(193), // เล่าปี่
			followUpId: 5,
			encounterId: 11,
			encounterNumber: "ENC-202612-OP0011",
			veterinarianId: DEFAULT_OWNER_VET_ID,
			followUpType: "SUTURE_REMOVAL",
			recommendedDate: addDaysToIsoDate(todayIso, 7),
			reason: "นัดตัดไหมและประเมินแผลผ่าตัด (7 วันหลังผ่าตัด)",
			linkedAppointmentId: null,
			linkedAppointmentNumber: null,
			status: "PENDING",
			contactLogNotes: null,
			createdByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
			createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60),
		},
		{
			...getSeedPartyFields(189), // ตาหวาน
			followUpId: 6,
			encounterId: 13,
			encounterNumber: "ENC-202612-OP0013",
			veterinarianId: DEFAULT_OWNER_VET_ID,
			followUpType: "RECHECK",
			recommendedDate: addDaysToIsoDate(todayIso, -4),
			reason: "ตรวจซ้ำภาวะผิวหนังแห้งหลังปรับอาหารเสริม",
			linkedAppointmentId: null,
			linkedAppointmentNumber: null,
			status: "COMPLETED",
			contactLogNotes: "เจ้าของพามาตรวจติดตามครบถ้วน อาการปกติแล้ว",
			createdByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
			createdAt: buildBangkokIsoDateTime(
				addDaysToIsoDate(todayIso, -11),
				14 * 60,
			),
		},
		{
			...getSeedPartyFields(184), // เรียม
			followUpId: 7,
			encounterId: 8,
			encounterNumber: "ENC-202612-OP0008",
			veterinarianId: DEFAULT_OWNER_VET_ID,
			followUpType: "PHONE_CHECK",
			recommendedDate: addDaysToIsoDate(todayIso, -2),
			reason: "โทรประเมินการกินอาหารและการขับถ่ายหลังปรับยา",
			linkedAppointmentId: null,
			linkedAppointmentNumber: null,
			status: "CANCELLED",
			contactLogNotes: "เจ้าของแจ้งว่ากินอาหารและขับถ่ายปกติแล้ว จึงปิดรายการติดตาม",
			createdByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
			createdAt: buildBangkokIsoDateTime(
				addDaysToIsoDate(todayIso, -6),
				12 * 60,
			),
		},
		{
			...getSeedPartyFields(185), // โคโค่ (Encounter #7)
			followUpId: 8,
			encounterId: 7,
			encounterNumber: "ENC-202612-OP0007",
			veterinarianId: DEFAULT_OWNER_VET_ID,
			followUpType: "RECHECK",
			recommendedDate: addDaysToIsoDate(todayIso, 3),
			reason: "นัดล้างแผลและตรวจดูแผลเปิดฝีสะโพกซ้าย (ครบ 3 วัน)",
			linkedAppointmentId: null,
			linkedAppointmentNumber: null,
			status: "PENDING",
			contactLogNotes: null,
			createdByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
			createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 50),
		},
		{
			...getSeedPartyFields(187), // ไมโล สุนัข (Encounter #20)
			followUpId: 9,
			encounterId: 20,
			encounterNumber: "ENC-202612-HS0020",
			veterinarianId: DEFAULT_OWNER_VET_ID,
			followUpType: "SUTURE_REMOVAL",
			recommendedDate: addDaysToIsoDate(todayIso, 6),
			reason: "นัดตัดไหมและตรวจแผลผ่าตัดทำหมัน (ครบ 7 วันหลังผ่าตัด)",
			linkedAppointmentId: null,
			linkedAppointmentNumber: null,
			status: "PENDING",
			contactLogNotes: null,
			createdByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
			createdAt: buildBangkokIsoDateTime(yesterdayIso, 16 * 60 + 15),
		},
	];
}

function buildSeedVaccinePlans(todayIso: string): RecallVaccinePlanItemDto[] {
	return [
		{
			...getSeedPartyFields(182), // โซเฟีย
			vaccinationPlanId: 1,
			category: "VACCINE",
			itemName: "วัคซีนรวมแมวเข็มกระตุ้น",
			doseSequence: "เข็มที่ 2",
			targetDiseases: "ไข้หัดแมว และหวัดแมว",
			plannedDueDate: todayIso,
			earliestValidDate: addDaysToIsoDate(todayIso, -3),
			latestValidDate: addDaysToIsoDate(todayIso, 7),
			planStatus: "DUE",
			linkedAppointmentId: 105,
			linkedAppointmentNumber: "APT-202612-VC0105",
			skipOrCancelReason: null,
			contactLogNotes: "ยืนยันนัดหมายกับบริษัท เพ็ทแคร์ พาร์ค จำกัด เรียบร้อย",
			plannedByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
		},
		{
			...getSeedPartyFields(179), // มะลิ
			vaccinationPlanId: 2,
			category: "PARASITE_CONTROL",
			itemName: "ป้องกันเห็บหมัดและพยาธิหนอนหัวใจรายเดือน",
			doseSequence: "รอบเดือนที่ 12",
			targetDiseases: "เห็บ หมัด ไรขี้เรื้อน และพยาธิหนอนหัวใจ",
			plannedDueDate: addDaysToIsoDate(todayIso, -2),
			earliestValidDate: addDaysToIsoDate(todayIso, -5),
			latestValidDate: addDaysToIsoDate(todayIso, 5),
			planStatus: "OVERDUE",
			linkedAppointmentId: null,
			linkedAppointmentNumber: null,
			skipOrCancelReason: null,
			contactLogNotes: null,
			plannedByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
		},
		{
			...getSeedPartyFields(185), // โคโค่
			vaccinationPlanId: 3,
			category: "VACCINE",
			itemName: "วัคซีนป้องกันโรคพิษสุนัขบ้าประจำปี",
			doseSequence: "เข็มกระตุ้นรายปี",
			targetDiseases: "โรคพิษสุนัขบ้า",
			plannedDueDate: addDaysToIsoDate(todayIso, 2),
			earliestValidDate: addDaysToIsoDate(todayIso, -4),
			latestValidDate: addDaysToIsoDate(todayIso, 14),
			planStatus: "DUE",
			linkedAppointmentId: null,
			linkedAppointmentNumber: null,
			skipOrCancelReason: null,
			contactLogNotes: null,
			plannedByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
		},
		{
			...getSeedPartyFields(177), // ไมโล (แมว)
			vaccinationPlanId: 4,
			category: "DEWORMING",
			itemName: "ยาถ่ายพยาธิภายในสำหรับแมว (ชนิดป้อน/หยดหลัง)",
			doseSequence: "รอบไตรมาสที่ 4",
			targetDiseases: "พยาธิตัวกลม และพยาธิตัวตืด",
			plannedDueDate: todayIso,
			earliestValidDate: addDaysToIsoDate(todayIso, -5),
			latestValidDate: addDaysToIsoDate(todayIso, 10),
			planStatus: "DUE",
			linkedAppointmentId: null,
			linkedAppointmentNumber: null,
			skipOrCancelReason: null,
			contactLogNotes: "สอบถามเจ้าของแล้ว แจ้งว่าจะพาเข้ามาพร้อมช่วงวันหยุด",
			plannedByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
		},
		{
			...getSeedPartyFields(189), // ตาหวาน
			vaccinationPlanId: 5,
			category: "VACCINE",
			itemName: "วัคซีนรวมแมวและลิวคีเมีย (เข็มกระตุ้นรายปี)",
			doseSequence: "เข็มประจำปี",
			targetDiseases: "ไข้หัดแมว, หวัดแมว, ลิวคีเมียในแมว",
			plannedDueDate: addDaysToIsoDate(todayIso, 14),
			earliestValidDate: addDaysToIsoDate(todayIso, 7),
			latestValidDate: addDaysToIsoDate(todayIso, 28),
			planStatus: "PLANNED",
			linkedAppointmentId: null,
			linkedAppointmentNumber: null,
			skipOrCancelReason: null,
			contactLogNotes: null,
			plannedByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
		},
		{
			...getSeedPartyFields(190), // เศรษฐี
			vaccinationPlanId: 6,
			category: "DEWORMING",
			itemName: "ถ่ายพยาธิและป้องกันไรหูประจำไตรมาส",
			doseSequence: "รอบไตรมาสที่ 4",
			targetDiseases: "พยาธิภายใน, ไรหู และปรสิตภายนอก",
			plannedDueDate: addDaysToIsoDate(todayIso, -1),
			earliestValidDate: addDaysToIsoDate(todayIso, -7),
			latestValidDate: addDaysToIsoDate(todayIso, 7),
			planStatus: "COMPLETED",
			linkedAppointmentId: null,
			linkedAppointmentNumber: null,
			skipOrCancelReason: null,
			contactLogNotes: "รับบริการเรียบร้อยเมื่อวาน",
			plannedByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
		},
		{
			...getSeedPartyFields(188), // ไข่เจียว
			vaccinationPlanId: 7,
			category: "PARASITE_CONTROL",
			itemName: "โปรแกรมหยอดป้องกันเห็บหมัดรายเดือน",
			doseSequence: "รอบเดือนธันวาคม",
			targetDiseases: "เห็บ หมัด และไรขี้เรื้อน",
			plannedDueDate: addDaysToIsoDate(todayIso, -3),
			earliestValidDate: addDaysToIsoDate(todayIso, -6),
			latestValidDate: addDaysToIsoDate(todayIso, 4),
			planStatus: "SKIPPED",
			linkedAppointmentId: null,
			linkedAppointmentNumber: null,
			skipOrCancelReason: "สัตวแพทย์ให้เว้นช่วงชั่วคราวระหว่างรอประเมินสุขภาพช่องปาก",
			contactLogNotes: null,
			plannedByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
		},
		{
			...getSeedPartyFields(209), // เจ้าแก่ (DECEASED synthetic historical plan)
			vaccinationPlanId: 8,
			category: "VACCINE",
			itemName: "วัคซีนพิษสุนัขบ้าประจำปี (แผนเดิม)",
			doseSequence: "เข็มประจำปี",
			targetDiseases: "โรคพิษสุนัขบ้า",
			plannedDueDate: addDaysToIsoDate(todayIso, -5),
			earliestValidDate: addDaysToIsoDate(todayIso, -10),
			latestValidDate: addDaysToIsoDate(todayIso, 5),
			planStatus: "CANCELLED",
			linkedAppointmentId: null,
			linkedAppointmentNumber: null,
			skipOrCancelReason: "สัตว์เลี้ยงเสียชีวิตแล้ว ระบบปิดแผนอัตโนมัติ",
			contactLogNotes: null,
			plannedByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
		},
	];
}

export function createInitialAppointmentBoardData(
	todayIso = getTodayBangkokIsoDate(),
): AppointmentBoardResponse {
	return {
		referenceTodayIso: todayIso,
		appointments: buildSeedAppointments(todayIso),
		scheduleExceptions: buildSeedScheduleExceptions(todayIso),
		reminders: buildSeedReminders(todayIso),
		followUps: buildSeedFollowUps(todayIso),
		vaccinePlans: buildSeedVaccinePlans(todayIso),
	};
}
