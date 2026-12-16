import { SEED_CORE_SERVICE_CATALOGS } from "#/client/caches/core/mocks/core.mock-seed";
import {
	OWNER_ACTOR_DISPLAY_NAME,
	SEED_OWNER_EMPLOYEE,
} from "#/client/caches/employees/mocks/employees.mock-seed";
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

const SEED_PARTY_PROFILES: Record<number, SeedPartyProfile> = {
	9101: {
		ownerId: 9001,
		ownerCode: "OWN-202612-AA0101",
		ownerName: "นายธนพล ศิริสุข",
		ownerPhone: "0812345678",
		ownerLineId: "@thanapon.s",
		ownerEmail: "thanapon@example.com",
		ownerAppointmentConsent: true,
		petId: 9101,
		petCode: "PET-202612-AA0101",
		petName: "มะลิ",
		speciesName: "สุนัข",
		speciesGroup: "CANINE",
		breedName: "โกลเด้น รีทรีฟเวอร์",
		petAgeLabel: "3 ปี 4 เดือน",
		petStatus: "ACTIVE",
		petTemperament: "DOCILE",
	},
	9102: {
		ownerId: 9002,
		ownerCode: "OWN-202612-AA0102",
		ownerName: "นางสาวกัญญา รัตนากร",
		ownerPhone: "0898765432",
		ownerLineId: "kanya.r",
		ownerEmail: null,
		ownerAppointmentConsent: true,
		petId: 9102,
		petCode: "PET-202612-AA0102",
		petName: "มินิ",
		speciesName: "แมว",
		speciesGroup: "FELINE",
		breedName: "บริติช ชอร์ตแฮร์",
		petAgeLabel: "1 ปี 6 เดือน",
		petStatus: "ACTIVE",
		petTemperament: "NERVOUS",
	},
	9103: {
		ownerId: 9003,
		ownerCode: "OWN-202612-AA0103",
		ownerName: "นายปิติ วงศ์สุวรรณ",
		ownerPhone: "0824567890",
		ownerLineId: null,
		ownerEmail: null,
		ownerAppointmentConsent: true,
		petId: 9103,
		petCode: "PET-202612-AA0103",
		petName: "ถุงทอง",
		speciesName: "สุนัข",
		speciesGroup: "CANINE",
		breedName: "ชิสุ",
		petAgeLabel: "6 ปี",
		petStatus: "ACTIVE",
		petTemperament: "DOCILE",
	},
	9104: {
		ownerId: 9004,
		ownerCode: "OWN-202612-AA0104",
		ownerName: "นางสุภาภรณ์ แก้วมณี",
		ownerPhone: "0865554321",
		ownerLineId: "@supaporn.k",
		ownerEmail: null,
		ownerAppointmentConsent: true,
		petId: 9104,
		petCode: "PET-202612-AA0104",
		petName: "ปุยฝ้าย",
		speciesName: "กระต่าย",
		speciesGroup: "RABBIT",
		breedName: "ฮอลแลนด์ ลอป",
		petAgeLabel: "2 ปี",
		petStatus: "ACTIVE",
		petTemperament: "DOCILE",
	},
	201: {
		ownerId: 101,
		ownerCode: "OWN-202611-CH0101",
		ownerName: "นายชาตรี สุขสันต์",
		ownerPhone: "0814529310",
		ownerLineId: "@chatree.s",
		ownerEmail: "chatree@example.com",
		ownerAppointmentConsent: true,
		petId: 201,
		petCode: "PET-202611-MC0201",
		petName: "ม็อคค่า",
		speciesName: "สุนัข",
		speciesGroup: "CANINE",
		breedName: "พุดเดิ้ล",
		petAgeLabel: "4 เดือน",
		petStatus: "ACTIVE",
		petTemperament: "DOCILE",
	},
	203: {
		ownerId: 103,
		ownerCode: "OWN-202611-TN0103",
		ownerName: "นายต้น ธีรภัทร",
		ownerPhone: "0859412038",
		ownerLineId: "ton.teerapat",
		ownerEmail: null,
		ownerAppointmentConsent: true,
		petId: 203,
		petCode: "PET-202611-BR0203",
		petName: "บราวนี่",
		speciesName: "สุนัข",
		speciesGroup: "CANINE",
		breedName: "โกลเด้นรีทรีฟเวอร์",
		petAgeLabel: "1 ปี 2 เดือน",
		petStatus: "ACTIVE",
		petTemperament: "DOCILE",
	},
	207: {
		ownerId: 106,
		ownerCode: "OWN-202609-PK0106",
		ownerName: "นางสาวแป้ง กัลยา",
		ownerPhone: "0841937652",
		ownerLineId: null,
		ownerEmail: null,
		ownerAppointmentConsent: false,
		petId: 207,
		petCode: "PET-202609-RK0207",
		petName: "เจ้าร็อคกี้",
		speciesName: "สุนัข",
		speciesGroup: "CANINE",
		breedName: "ร็อตไวเลอร์",
		petAgeLabel: "3 ปี",
		petStatus: "ACTIVE",
		petTemperament: "NEEDS_MUZZLE",
	},
	208: {
		ownerId: 107,
		ownerCode: "OWN-202611-PL0107",
		ownerName: "นายภาคิน เลิศปัญญา",
		ownerPhone: "0958214370",
		ownerLineId: "pakin.lp",
		ownerEmail: "pakin@example.com",
		ownerAppointmentConsent: true,
		petId: 208,
		petCode: "PET-202611-OR0208",
		petName: "เจ้าส้ม",
		speciesName: "แมว",
		speciesGroup: "FELINE",
		breedName: "ไทยวิเชียรมาศ",
		petAgeLabel: "2 ปี 3 เดือน",
		petStatus: "ACTIVE",
		petTemperament: "DOCILE",
	},
	211: {
		ownerId: 108,
		ownerCode: "OWN-202611-PW0108",
		ownerName: "นางสาวพรพิมล วัฒนาชัย",
		ownerPhone: "0863124598",
		ownerLineId: "@pornpimon.w",
		ownerEmail: "pornpimon@example.com",
		ownerAppointmentConsent: true,
		petId: 211,
		petCode: "PET-202611-SN0211",
		petName: "ซันนี่",
		speciesName: "นก",
		speciesGroup: "AVIAN",
		breedName: "ซันคอนัวร์",
		petAgeLabel: "2 ปี",
		petStatus: "ACTIVE",
		petTemperament: "DOCILE",
	},
	212: {
		ownerId: 108,
		ownerCode: "OWN-202611-PW0108",
		ownerName: "นางสาวพรพิมล วัฒนาชัย",
		ownerPhone: "0863124598",
		ownerLineId: "@pornpimon.w",
		ownerEmail: "pornpimon@example.com",
		ownerAppointmentConsent: true,
		petId: 212,
		petCode: "PET-202611-SW0212",
		petName: "สโนว์",
		speciesName: "สัตว์พิเศษ",
		speciesGroup: "EXOTIC",
		breedName: "ชูการ์ไกลเดอร์",
		petAgeLabel: "1 ปี 6 เดือน",
		petStatus: "ACTIVE",
		petTemperament: "NERVOUS",
	},
	209: {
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
	},
};

function getSeedPartyFields(petId: number) {
	const party = SEED_PARTY_PROFILES[petId];
	if (!party) {
		throw new Error(`Missing seed party profile for petId ${petId}`);
	}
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
	const party = SEED_PARTY_PROFILES[params.petId];
	if (!party) {
		throw new Error(`Missing seed party profile for petId ${params.petId}`);
	}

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
			reason: "กันเวลาผ่าตัดทำหมันสุนัขใหญ่ (น้องบราวนี่)",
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
			reason: "กันเวลาศัลยกรรมและทำฟันสัตว์เลี้ยงพิเศษ (Exotic)",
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
			petId: 9101,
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
			petId: 9102,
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
			petId: 9103,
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
			petId: 9104,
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
			petId: 201,
			appointmentType: "VACCINATION",
			appointmentDate: todayIso,
			startMinute: 11 * 60,
			endMinute: 11 * 60 + 30,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			appointmentReason: "ฉีดวัคซีนรวมสุนัข 5 โรค เข็มกระตุ้นที่ 2",
			bookingChannel: "LINE_OA",
			bookingStatus: "CONFIRMED",
			confirmationStatus: "CONFIRMED",
			services: [buildServiceSnapshot(3, 30)],
			linkedVaccinePlanId: 1,
		}),
		createSeedAppointment({
			appointmentId: 106,
			appointmentNumber: "APT-202612-SX0106",
			petId: 203,
			appointmentType: "SURGERY",
			appointmentDate: todayIso,
			startMinute: 14 * 60,
			endMinute: 15 * 60 + 30,
			veterinarianId: DEFAULT_OWNER_VET_ID,
			appointmentReason: "ผ่าตัดทำหมันสุนัขเพศเมีย (ช่วงกันเวลาผ่าตัด)",
			bookingChannel: "COUNTER",
			bookingStatus: "CONFIRMED",
			confirmationStatus: "CONFIRMED",
			internalNotes: "งดน้ำงดอาหารล่วงหน้า 8 ชั่วโมง",
			services: [buildServiceSnapshot(9, 90)],
		}),
		createSeedAppointment({
			appointmentId: 107,
			appointmentNumber: "APT-202612-RK0107",
			petId: 207,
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
			petId: 208,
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
			petId: 211,
			appointmentType: "CONSULTATION",
			appointmentDate: todayIso,
			startMinute: 17 * 60,
			endMinute: 17 * 60 + 30,
			veterinarianId: null,
			appointmentReason: "ตรวจสุขภาพนกและตัดแต่งปลายเล็บ",
			bookingChannel: "PHONE",
			bookingStatus: "CONFIRMED",
			confirmationStatus: "CONFIRMED",
			services: [buildServiceSnapshot(1, 30)],
		}),
		createSeedAppointment({
			appointmentId: 110,
			appointmentNumber: "APT-202612-LV0110",
			petId: 201,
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
			petId: 207,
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
			petId: 9101,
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
			petId: 9102,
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
			petId: 9103,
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
	return [
		{
			reminderId: 1,
			appointmentId: 105,
			ownerId: 101,
			reminderType: "BEFORE_APPOINTMENT",
			channel: "LINE_OA",
			recipient: "คุณชาตรี สุขสันต์ (น้องม็อคค่า)",
			messageContent:
				"แจ้งเตือนนัดหมายฉีดวัคซีนน้องม็อคค่า วันนี้เวลา 11:00 น. กับ น.สพ. สมศักดิ์ ใจดี",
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
			ownerId: 106,
			reminderType: "CONFIRMATION_FOLLOW_UP",
			channel: "LINE_OA",
			recipient: "คุณพิมพ์ชนก มั่นคง (น้องมิลค์)",
			messageContent: "แจ้งเตือนนัดหมายตรวจสุขภาพผ่าน LINE OA",
			scheduledAt: buildBangkokIsoDateTime(todayIso, 9 * 60),
			sentAt: null,
			deliveryStatus: "BLOCKED_NO_CONSENT",
			sentByName: null,
			lastError: "Owner declined automated appointment messages",
			createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60),
		},
		{
			reminderId: 3,
			appointmentId: 110,
			ownerId: 101,
			reminderType: "BEFORE_APPOINTMENT",
			channel: "LINE_OA",
			recipient: "คุณชาตรี สุขสันต์ (น้องม็อคค่า)",
			messageContent:
				"แจ้งเตือนนัดตรวจติดตามหลังฉีดวัคซีนน้องม็อคค่า วันนี้เวลา 14:00 น. กับ น.สพ. สมศักดิ์ ใจดี",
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
			...getSeedPartyFields(201),
			followUpId: 1,
			encounterId: 501,
			encounterNumber: "ENC-202612-OP0501",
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
			...getSeedPartyFields(207),
			followUpId: 2,
			encounterId: 502,
			encounterNumber: "ENC-202612-DX0502",
			veterinarianId: DEFAULT_OWNER_VET_ID,
			followUpType: "LAB_RECHECK",
			recommendedDate: yesterdayIso,
			reason: "นัดฟังผลตรวจผิวหนังและประเมินค่าตับหลังเริ่มยารักษา (เลยกำหนด 1 วัน)",
			linkedAppointmentId: null,
			linkedAppointmentNumber: null,
			status: "PENDING",
			contactLogNotes: "โทรแจ้งผลเบื้องต้นแล้ว รอคุณแป้งแจ้งวันสะดวกพาสุนัขเข้ามาตรวจซ้ำ",
			createdByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
			createdAt: buildBangkokIsoDateTime(
				addDaysToIsoDate(todayIso, -4),
				15 * 60,
			),
		},
		{
			...getSeedPartyFields(211),
			followUpId: 3,
			encounterId: 503,
			encounterNumber: "ENC-202612-AV0503",
			veterinarianId: DEFAULT_OWNER_VET_ID,
			followUpType: "PHONE_CHECK",
			recommendedDate: todayIso,
			reason: "โทรสอบถามอาการหายใจและปริมาณกินอาหารนกซันคอนัวร์หลังรับยา 3 วัน",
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
			...getSeedPartyFields(9102),
			followUpId: 4,
			encounterId: 504,
			encounterNumber: "ENC-202612-OP0504",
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
			...getSeedPartyFields(203),
			followUpId: 5,
			encounterId: 505,
			encounterNumber: "ENC-202612-SR0505",
			veterinarianId: DEFAULT_OWNER_VET_ID,
			followUpType: "SUTURE_REMOVAL",
			recommendedDate: addDaysToIsoDate(todayIso, 7),
			reason: "นัดตัดไหมและประเมินแผลผ่าตัดทำหมัน (7 วันหลังผ่าตัด)",
			linkedAppointmentId: null,
			linkedAppointmentNumber: null,
			status: "PENDING",
			contactLogNotes: null,
			createdByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
			createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60),
		},
		{
			...getSeedPartyFields(212),
			followUpId: 6,
			encounterId: 506,
			encounterNumber: "ENC-202612-EX0506",
			veterinarianId: DEFAULT_OWNER_VET_ID,
			followUpType: "RECHECK",
			recommendedDate: addDaysToIsoDate(todayIso, -4),
			reason: "ตรวจซ้ำภาวะผิวหนังแห้งในชูการ์ไกลเดอร์หลังปรับอาหารเสริม",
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
			...getSeedPartyFields(9104),
			followUpId: 7,
			encounterId: 507,
			encounterNumber: "ENC-202612-RB0507",
			veterinarianId: DEFAULT_OWNER_VET_ID,
			followUpType: "PHONE_CHECK",
			recommendedDate: addDaysToIsoDate(todayIso, -2),
			reason: "โทรประเมินการกินหญ้าและขับถ่ายหลังปรับทางเดินอาหารกระต่าย",
			linkedAppointmentId: null,
			linkedAppointmentNumber: null,
			status: "CANCELLED",
			contactLogNotes: "เจ้าของแจ้งว่ากระต่ายกินหญ้าและขับถ่ายปกติแล้ว จึงปิดรายการติดตาม",
			createdByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
			createdAt: buildBangkokIsoDateTime(
				addDaysToIsoDate(todayIso, -6),
				12 * 60,
			),
		},
	];
}

function buildSeedVaccinePlans(todayIso: string): RecallVaccinePlanItemDto[] {
	return [
		{
			...getSeedPartyFields(201),
			vaccinationPlanId: 1,
			category: "VACCINE",
			itemName: "วัคซีนรวมสุนัข 5 โรค (DHPPi+L)",
			doseSequence: "เข็มที่ 2",
			targetDiseases: "หัดสุนัข, ลำไส้อักเสบ, ตับอักเสบ, หวัด, ฉี่หนู",
			plannedDueDate: todayIso,
			earliestValidDate: addDaysToIsoDate(todayIso, -3),
			latestValidDate: addDaysToIsoDate(todayIso, 7),
			planStatus: "DUE",
			linkedAppointmentId: 105,
			linkedAppointmentNumber: "APT-202612-VC0105",
			skipOrCancelReason: null,
			contactLogNotes: "ทัก LINE OA ยืนยันนัดกับคุณชาตรีเรียบร้อย",
			plannedByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
		},
		{
			...getSeedPartyFields(9101),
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
			...getSeedPartyFields(207),
			vaccinationPlanId: 3,
			category: "VACCINE",
			itemName: "วัคซีนป้องกันโรคพิษสุนัขบ้าประจำปี",
			doseSequence: "เข็มกระตุ้นรายปี",
			targetDiseases: "โรคพิษสุนัขบ้า (Rabies)",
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
			...getSeedPartyFields(9102),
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
			contactLogNotes: "ทักสอบถามคุณกัญญาแล้ว แจ้งว่าจะพาเข้ามาพร้อมช่วงวันหยุด",
			plannedByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
		},
		{
			...getSeedPartyFields(208),
			vaccinationPlanId: 5,
			category: "VACCINE",
			itemName: "วัคซีนรวมแมว + ลิวคีเมีย (เข็มกระตุ้นรายปี)",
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
			...getSeedPartyFields(212),
			vaccinationPlanId: 6,
			category: "DEWORMING",
			itemName: "ถ่ายพยาธิและป้องกันไรหูสัตว์เลี้ยงพิเศษ (Exotic)",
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
			...getSeedPartyFields(9103),
			vaccinationPlanId: 7,
			category: "PARASITE_CONTROL",
			itemName: "โปรแกรมหยอดป้องกันเห็บหมัดรายเดือน (สุนัขสูงวัย)",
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
			...getSeedPartyFields(209),
			vaccinationPlanId: 8,
			category: "VACCINE",
			itemName: "วัคซีนพิษสุนัขบ้าประจำปี (แผนเดิม)",
			doseSequence: "เข็มประจำปี",
			targetDiseases: "โรคพิษสุนัขบ้า (Rabies)",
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
