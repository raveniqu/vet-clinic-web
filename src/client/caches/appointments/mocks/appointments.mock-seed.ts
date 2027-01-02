import { FALLBACK_MOCK_ACTOR } from "#/client/caches/shared/mock-actor.helper";
import { getRealSeedParty } from "#/client/caches/shared/real-parties.mock-seed";
import {
	addDaysToIsoDate,
	buildBangkokIsoDateTime,
} from "#/client/shared/helpers/bangkok-time.helper";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type {
	AppointmentBookingChannelDto,
	AppointmentBookingStatusDto,
	AppointmentCancellationTypeDto,
	AppointmentConfirmationStatusDto,
	AppointmentPriorityLevelDto,
	AppointmentSourceDto,
	AppointmentTypeDto,
} from "#/shared/schemas/appointments/appointment-enums.schema";
import type {
	AppointmentBoardResponse,
	AppointmentItemDto,
	AppointmentReminderItemDto,
	AppointmentServiceSnapshotDto,
	ClinicScheduleExceptionDto,
	RecallFollowUpItemDto,
	RecallVaccinePlanItemDto,
} from "#/shared/schemas/appointments/appointment-responses.schema";
import type { CoreSpeciesGroupDto } from "#/shared/schemas/core/core-enums.schema";
import type { ServiceCatalogItemDto } from "#/shared/schemas/core/core-responses.schema";
import type { EncounterStatusDto } from "#/shared/schemas/encounters/encounter-enums.schema";
import type {
	PetStatusDto,
	PetTemperamentDto,
} from "#/shared/schemas/pets/pet-enums.schema";

export const APPOINTMENT_MOCK_STAFF_ACTOR_NAME = FALLBACK_MOCK_ACTOR.fullName;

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

const SEED_FALLBACK_CATALOG_TIMESTAMP = "2026-01-01T00:00:00.000Z";

export const SEED_APPOINTMENT_FALLBACK_SERVICE_CATALOGS: readonly ServiceCatalogItemDto[] =
	[
		{
			serviceCatalogId: 1,
			serviceName: "ตรวจร่างกายและให้คำปรึกษาทั่วไป",
			serviceCategoryId: 1,
			categoryCode: "CONSULTATION",
			description: "ซักประวัติ ตรวจร่างกายเบื้องต้น และวางแผนการรักษา",
			defaultDurationMinutes: 30,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: false,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 2,
			serviceName: "โปรแกรมตรวจสุขภาพประจำปี (Basic Check-up)",
			serviceCategoryId: 3,
			categoryCode: "HEALTH_CHECK",
			description: "ตรวจร่างกายครบระบบพร้อมประเมินสุขภาพประจำปี",
			defaultDurationMinutes: 45,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: true,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 3,
			serviceName: "ฉีดวัคซีนรวมสุนัข 5 โรค (DHPPi+L)",
			serviceCategoryId: 2,
			categoryCode: "VACCINATION",
			description: "ตรวจร่างกายก่อนฉีดและฉีดวัคซีนรวมสุนัข 5 โรค",
			defaultDurationMinutes: 30,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: false,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 4,
			serviceName: "ฉีดวัคซีนรวมแมว + ลิวคีเมีย",
			serviceCategoryId: 2,
			categoryCode: "VACCINATION",
			description: "ตรวจร่างกายก่อนฉีดและฉีดวัคซีนรวมแมวและลิวคีเมีย",
			defaultDurationMinutes: 30,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: false,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 5,
			serviceName: "ฉีดวัคซีนพิษสุนัขบ้า + ป้องกันปรสิต",
			serviceCategoryId: 2,
			categoryCode: "VACCINATION",
			description: "ฉีดวัคซีนป้องกันโรคพิษสุนัขบ้ารายปี",
			defaultDurationMinutes: 30,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: false,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 6,
			serviceName: "ตรวจติดตามอาการหลังรักษา / ดูแผล",
			serviceCategoryId: 4,
			categoryCode: "WOUND_CARE",
			description: "ประเมินอาการซ้ำและตรวจความคืบหน้าหลังการรักษา",
			defaultDurationMinutes: 30,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: true,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 7,
			serviceName: "ตัดไหมและประเมินแผลหลังผ่าตัด",
			serviceCategoryId: 4,
			categoryCode: "WOUND_CARE",
			description: "ตรวจแผลผ่าตัดและตัดไหมเมื่อแผลสมานดี",
			defaultDurationMinutes: 30,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: true,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 8,
			serviceName: "ให้น้ำเกลือใต้ผิวหนัง / ฉีดยาต่อเนื่อง",
			serviceCategoryId: 5,
			categoryCode: "MEDICAL_TREATMENT",
			description: "ให้สารน้ำใต้ผิวหนังหรือฉีดยาตามแผนการรักษาต่อเนื่อง",
			defaultDurationMinutes: 45,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: false,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 9,
			serviceName: "ผ่าตัดทำหมันสุนัข (รวมพักฟื้นระหว่างวัน)",
			serviceCategoryId: 6,
			categoryCode: "SURGERY",
			description: "ผ่าตัดทำหมันสุนัขเพศผู้/เมีย พร้อมเฝ้าระวังพักฟื้นระหว่างวัน",
			defaultDurationMinutes: 120,
			preBufferMinutes: 15,
			postBufferMinutes: 15,
			requiresAppointment: true,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 10,
			serviceName: "ขูดหินปูนและตรวจช่องปาก (วางยาสลบ)",
			serviceCategoryId: 7,
			categoryCode: "DENTAL",
			description: "ขูดหินปูน ขัดเงาฟัน และตรวจประเมินสภาพเหงือกและรากฟัน",
			defaultDurationMinutes: 90,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: true,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 11,
			serviceName: "ตรวจเลือด (CBC + Blood Chemistry) และอัลตราซาวนด์",
			serviceCategoryId: 8,
			categoryCode: "LABORATORY",
			description: "ตรวจความสมบูรณ์ของเม็ดเลือด ค่าตับ-ไต และสแกนช่องท้อง",
			defaultDurationMinutes: 45,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: true,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 12,
			serviceName: "ตรวจออกใบรับรองสุขภาพสัตว์เลี้ยง",
			serviceCategoryId: 11,
			categoryCode: "OTHER_SERVICES",
			description: "ตรวจร่างกายและออกเอกสารรับรองสุขภาพสำหรับเดินทาง",
			defaultDurationMinutes: 30,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: false,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 13,
			serviceName: "ตรวจรักษาสัตว์เลี้ยงพิเศษ (Exotic)",
			serviceCategoryId: 1,
			categoryCode: "CONSULTATION",
			description: "ตรวจวินิจฉัยและให้คำแนะนำการเลี้ยงสำหรับกระต่าย นก และสัตว์พิเศษ",
			defaultDurationMinutes: 30,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: false,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 14,
			serviceName: "หยอดป้องกันเห็บหมัด / พยาธิหนอนหัวใจ",
			serviceCategoryId: 10,
			categoryCode: "PREVENTIVE_CARE",
			description: "ชั่งน้ำหนักและหยอดหรือป้อนยาป้องกันปรสิตภายนอกและหนอนหัวใจ",
			defaultDurationMinutes: 15,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: false,
			requiresVeterinarian: false,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 15,
			serviceName: "ถ่ายพยาธิและป้องกันไรหูสัตว์เล็ก",
			serviceCategoryId: 10,
			categoryCode: "PREVENTIVE_CARE",
			description: "ตรวจไรหูและให้ยาป้องกันปรสิตสำหรับกระต่ายและสัตว์เลี้ยงขนาดเล็ก",
			defaultDurationMinutes: 15,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: false,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 16,
			serviceName: "ผ่าตัดทำหมันแมว (รวมพักฟื้นระหว่างวัน)",
			serviceCategoryId: 6,
			categoryCode: "SURGERY",
			description: "ผ่าตัดทำหมันแมวเพศผู้/เมีย พร้อมเฝ้าระวังพักฟื้นระหว่างวัน",
			defaultDurationMinutes: 90,
			preBufferMinutes: 15,
			postBufferMinutes: 15,
			requiresAppointment: true,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 17,
			serviceName: "ผ่าตัดก้อนเนื้อ / เย็บแผลเฉพาะจุด",
			serviceCategoryId: 6,
			categoryCode: "SURGERY",
			description: "ผ่าตัดเปิดระบายหนอง ตัดก้อนเนื้อขนาดเล็ก หรือเย็บบาดแผล",
			defaultDurationMinutes: 60,
			preBufferMinutes: 15,
			postBufferMinutes: 0,
			requiresAppointment: true,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 18,
			serviceName: "ตรวจช่องปากและถอนฟันน้ำนม / ฟันผุ",
			serviceCategoryId: 7,
			categoryCode: "DENTAL",
			description: "ประเมินสุขภาพช่องปากและถอนฟันซี่ที่มีปัญหา",
			defaultDurationMinutes: 60,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: true,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 19,
			serviceName: "กรอฟันหน้า / ตรวจฟันสัตว์เลี้ยงฟันแทะ",
			serviceCategoryId: 7,
			categoryCode: "DENTAL",
			description: "ตรวจเช็กฟันกรามและกรอปรับระดับฟันหน้าที่ยาวเกิน",
			defaultDurationMinutes: 30,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: true,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 20,
			serviceName: "ตรวจเลือดก่อนวางยาสลบ (Pre-Anesthetic Panel)",
			serviceCategoryId: 8,
			categoryCode: "LABORATORY",
			description: "ตรวจค่าตับ ไต และเม็ดเลือดเบื้องต้นก่อนทำหัตถการวางยาสลบ",
			defaultDurationMinutes: 30,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: false,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 21,
			serviceName: "ถ่ายภาพรังสีเอกซเรย์ (X-Ray)",
			serviceCategoryId: 9,
			categoryCode: "DIAGNOSTIC_IMAGING",
			description: "ถ่ายภาพเอกซเรย์ช่องอก ช่องท้อง หรือกระดูกและข้อ",
			defaultDurationMinutes: 30,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: true,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 22,
			serviceName: "ล้างแผลและทำแผลต่อเนื่อง",
			serviceCategoryId: 4,
			categoryCode: "WOUND_CARE",
			description: "ทำความสะอาดแผล ใส่ยา และพันแผลตามแผนรักษา",
			defaultDurationMinutes: 20,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: false,
			requiresVeterinarian: false,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 23,
			serviceName: "โปรแกรมตรวจสุขภาพสัตว์สูงวัย (Senior Check-up)",
			serviceCategoryId: 3,
			categoryCode: "HEALTH_CHECK",
			description: "ตรวจร่างกายและประเมินความเสื่อมอวัยวะสำหรับสัตว์อายุ 7 ปีขึ้นไป",
			defaultDurationMinutes: 60,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: true,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 24,
			serviceName: "ฝังไมโครชิปและลงทะเบียนประวัติ",
			serviceCategoryId: 11,
			categoryCode: "OTHER_SERVICES",
			description: "ฝังไมโครชิปมาตรฐานสากลพร้อมบันทึกเลขรหัสลงเวชระเบียน",
			defaultDurationMinutes: 20,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: false,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 25,
			serviceName: "ตรวจความสมบูรณ์ของเม็ดเลือด (CBC)",
			serviceCategoryId: 8,
			categoryCode: "LABORATORY",
			description: "ตรวจนับเม็ดเลือดแดง เม็ดเลือดขาว และเกล็ดเลือดในคลินิก",
			defaultDurationMinutes: 20,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: false,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 26,
			serviceName: "ตรวจค่าเคมีตับ ไต และอิเล็กโทรไลต์",
			serviceCategoryId: 8,
			categoryCode: "LABORATORY",
			description: "ตรวจค่าเอนไซม์ตับ การทำงานของไต โปรตีน และสมดุลเกลือแร่",
			defaultDurationMinutes: 25,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: false,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 27,
			serviceName: "ตรวจวิเคราะห์ปัสสาวะและตะกอน",
			serviceCategoryId: 8,
			categoryCode: "LABORATORY",
			description: "ตรวจความถ่วงจำเพาะ ค่ากรด-ด่าง และตะกอนผลึกในปัสสาวะ",
			defaultDurationMinutes: 20,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: false,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 28,
			serviceName: "ตรวจอุจจาระและปรสิตทางเดินอาหาร",
			serviceCategoryId: 8,
			categoryCode: "LABORATORY",
			description: "ตรวจพยาธิ โปรโตซัว และเชื้อแบคทีเรียจากการย้อมสีและปั่นลอย",
			defaultDurationMinutes: 20,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: false,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 29,
			serviceName: "ชุดตรวจคัดกรองโรคติดเชื้อ (ชุดตรวจเร็ว)",
			serviceCategoryId: 8,
			categoryCode: "LABORATORY",
			description: "ชุดตรวจแอนติเจนหรือแอนติบอดีโรคติดเชื้อที่สำคัญในสุนัขและแมว",
			defaultDurationMinutes: 15,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: false,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 30,
			serviceName: "ตรวจอัลตราซาวนด์ช่องท้อง",
			serviceCategoryId: 9,
			categoryCode: "DIAGNOSTIC_IMAGING",
			description: "ตรวจประเมินอวัยวะภายในช่องท้องด้วยคลื่นเสียงความถี่สูง",
			defaultDurationMinutes: 40,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: true,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 31,
			serviceName: "ส่งตรวจเพาะเชื้อแบคทีเรียและความไวต่อยา",
			serviceCategoryId: 8,
			categoryCode: "LABORATORY",
			description: "ส่งสิ่งส่งตรวจไปห้องปฏิบัติการภายนอกเพื่อเพาะเชื้อและทดสอบยาปฏิชีวนะ",
			defaultDurationMinutes: 15,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: false,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 32,
			serviceName: "ตรวจเซลล์วิทยาผิวหนังและขูดตรวจไร",
			serviceCategoryId: 8,
			categoryCode: "LABORATORY",
			description: "ขูดผิวหนังตรวจไรขี้เรื้อนและย้อมสีประเมินเซลล์การอักเสบ",
			defaultDurationMinutes: 20,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: false,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
		{
			serviceCatalogId: 33,
			serviceName: "ส่งตรวจฮอร์โมนและค่าเฉพาะทาง (ห้องปฏิบัติการภายนอก)",
			serviceCategoryId: 8,
			categoryCode: "LABORATORY",
			description: "ส่งตรวจฮอร์โมนไทรอยด์ คอร์ติซอล หรือค่าเฉพาะทางนอกคลินิก",
			defaultDurationMinutes: 15,
			preBufferMinutes: 0,
			postBufferMinutes: 0,
			requiresAppointment: false,
			requiresVeterinarian: true,
			isTaxable: false,
			status: "ACTIVE",
			createdAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
			updatedAt: SEED_FALLBACK_CATALOG_TIMESTAMP,
		},
	];

function buildServiceSnapshot(
	serviceCatalogId: number,
	durationOverride?: number,
	notesOverride?: string | null,
): AppointmentServiceSnapshotDto {
	const catalog =
		SEED_APPOINTMENT_FALLBACK_SERVICE_CATALOGS.find(
			(item) => item.serviceCatalogId === serviceCatalogId,
		) ?? SEED_APPOINTMENT_FALLBACK_SERVICE_CATALOGS[0];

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
	appointmentReason: string;
	bookingChannel: AppointmentBookingChannelDto;
	bookingStatus: AppointmentBookingStatusDto;
	confirmationStatus: AppointmentConfirmationStatusDto;
	source?: AppointmentSourceDto;
	priorityLevel?: AppointmentPriorityLevelDto;
	services: readonly AppointmentServiceSnapshotDto[];
	internalNotes?: string | null;
	noShowNotes?: string | null;
	cancellationType?: AppointmentCancellationTypeDto | null;
	cancellationReason?: string | null;
	ownerAppointmentConsentOverride?: boolean;
	rescheduledFromAppointmentId?: number | null;
	rescheduledFromAppointmentNumber?: string | null;
	rescheduledToAppointmentId?: number | null;
	rescheduledToAppointmentNumber?: string | null;
	inServiceAt?: string | null;
	completedAt?: string | null;
	linkedEncounterId?: number | null;
	linkedEncounterNumber?: string | null;
	linkedEncounterStatus?: EncounterStatusDto | null;
	linkedFollowUpId?: number | null;
	linkedVaccinePlanId?: number | null;
	createdDayOffset?: number;
	createdMinute?: number;
}): AppointmentItemDto {
	const party = resolveSeedParty(params.petId);
	const source = params.source ?? "SCHEDULED";
	const createdIsoDate = addDaysToIsoDate(
		params.appointmentDate,
		params.createdDayOffset ?? (source === "WALK_IN" ? 0 : -2),
	);
	const createdAt = buildBangkokIsoDateTime(
		createdIsoDate,
		params.createdMinute ??
			(source === "WALK_IN" ? params.startMinute : 10 * 60),
	);
	const confirmedAt =
		params.confirmationStatus === "CONFIRMED"
			? source === "WALK_IN"
				? createdAt
				: buildBangkokIsoDateTime(createdIsoDate, 14 * 60)
			: null;
	const inServiceAt =
		params.inServiceAt !== undefined
			? params.inServiceAt
			: params.bookingStatus === "IN_SERVICE" ||
					params.bookingStatus === "COMPLETED"
				? buildBangkokIsoDateTime(
						params.appointmentDate,
						params.startMinute + 2,
					)
				: null;
	const completedAt =
		params.completedAt !== undefined
			? params.completedAt
			: params.bookingStatus === "COMPLETED"
				? buildBangkokIsoDateTime(params.appointmentDate, params.endMinute)
				: null;

	return {
		appointmentId: params.appointmentId,
		appointmentNumber: params.appointmentNumber,
		rescheduledFromAppointmentId: params.rescheduledFromAppointmentId ?? null,
		rescheduledFromAppointmentNumber:
			params.rescheduledFromAppointmentNumber ?? null,
		rescheduledToAppointmentId: params.rescheduledToAppointmentId ?? null,
		rescheduledToAppointmentNumber:
			params.rescheduledToAppointmentNumber ?? null,
		ownerId: party.ownerId,
		ownerCode: party.ownerCode,
		ownerName: party.ownerName,
		ownerPhone: party.ownerPhone,
		ownerLineId: party.ownerLineId,
		ownerEmail: party.ownerEmail,
		ownerAppointmentConsent:
			params.ownerAppointmentConsentOverride ?? party.ownerAppointmentConsent,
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
		appointmentReason: params.appointmentReason,
		bookingChannel: params.bookingChannel,
		bookingStatus: params.bookingStatus,
		source,
		priorityLevel: params.priorityLevel ?? "NORMAL",
		internalNotes: params.internalNotes ?? null,
		confirmationStatus: params.confirmationStatus,
		confirmedAt,
		inServiceAt,
		completedAt,
		cancellationType:
			params.bookingStatus === "CANCELLED"
				? (params.cancellationType ?? "OWNER_REQUEST")
				: null,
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
		linkedEncounterId: params.linkedEncounterId ?? null,
		linkedEncounterNumber: params.linkedEncounterNumber ?? null,
		linkedEncounterStatus: params.linkedEncounterStatus ?? null,
		linkedFollowUpId: params.linkedFollowUpId ?? null,
		linkedVaccinePlanId: params.linkedVaccinePlanId ?? null,
		createdAt,
		updatedAt: completedAt ?? inServiceAt ?? confirmedAt ?? createdAt,
	};
}

function buildSeedScheduleExceptions(
	todayIso: string,
): ClinicScheduleExceptionDto[] {
	const tomorrowIso = addDaysToIsoDate(todayIso, 1);
	const inTwoDaysIso = addDaysToIsoDate(todayIso, 2);
	const inThreeDaysIso = addDaysToIsoDate(todayIso, 3);
	const inFourDaysIso = addDaysToIsoDate(todayIso, 4);

	return [
		{
			scheduleExceptionId: 1,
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
			petId: 179, // มะลิ (ชิวาวา) — วันนี้ พร้อมส่งเข้าตรวจ
			appointmentType: "HEALTH_CHECK",
			appointmentDate: todayIso,
			startMinute: 9 * 60 + 30,
			endMinute: 10 * 60,
			appointmentReason: "ตรวจสุขภาพประจำปีและตรวจเลือดคัดกรอง",
			bookingChannel: "LINE_OA",
			bookingStatus: "CONFIRMED",
			confirmationStatus: "CONFIRMED",
			internalNotes: "เจ้าของแจ้งว่าอดอาหารมาตั้งแต่ 22:00 น.",
			services: [
				buildServiceSnapshot(5, 20, "เจาะเลือดตรวจ CBC + เคมีตับไตหลังอดอาหาร"),
				buildServiceSnapshot(12, 10, "ลูกค้าต้องการรับใบรับรองฉบับภาษาอังกฤษ"),
			],
		}),
		createSeedAppointment({
			appointmentId: 102,
			appointmentNumber: "APT-202612-AA0102",
			petId: 177, // ไมโล (แมว)
			appointmentType: "VACCINATION",
			appointmentDate: todayIso,
			startMinute: 10 * 60 + 30,
			endMinute: 11 * 60,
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
			petId: 188, // ไข่เจียว (แมว) — ไม่ยินยอมรับแจ้งเตือนอัตโนมัติ
			appointmentType: "DENTAL",
			appointmentDate: todayIso,
			startMinute: 13 * 60,
			endMinute: 13 * 60 + 45,
			appointmentReason: "ตรวจประเมินช่องปากและหินปูนก่อนนัดขูดหินปูน",
			bookingChannel: "COUNTER",
			bookingStatus: "PENDING_CONFIRMATION",
			confirmationStatus: "PENDING",
			ownerAppointmentConsentOverride: false,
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
			petId: 185, // โคโค่ (สุนัข AGGRESSIVE) — โทรไม่รับสาย
			appointmentType: "CONSULTATION",
			appointmentDate: todayIso,
			startMinute: 16 * 60 + 30,
			endMinute: 17 * 60,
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
			petId: 189, // ตาหวาน (แมว) — ลูกค้าปฏิเสธ/ขอเลื่อน
			appointmentType: "HEALTH_CHECK",
			appointmentDate: todayIso,
			startMinute: 10 * 60,
			endMinute: 10 * 60 + 30,
			appointmentReason: "ตรวจสุขภาพทั่วไปและชั่งน้ำหนักติดตาม",
			bookingChannel: "LINE_OA",
			bookingStatus: "PENDING_CONFIRMATION",
			confirmationStatus: "DECLINED",
			internalNotes: "ลูกค้าแจ้งว่าติดธุระ รอโทรตกลงวันนัดใหม่",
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
			appointmentReason: "ตรวจสุขภาพทั่วไปและตัดแต่งปลายเล็บ",
			bookingChannel: "PHONE",
			bookingStatus: "CONFIRMED",
			confirmationStatus: "CONFIRMED",
			services: [buildServiceSnapshot(1, 30)],
		}),
		createSeedAppointment({
			appointmentId: 110,
			appointmentNumber: "APT-202612-LV0110",
			petId: 182, // โซเฟีย (แมว) — เลื่อนมาจาก 119
			appointmentType: "FOLLOW_UP",
			appointmentDate: tomorrowIso,
			startMinute: 14 * 60,
			endMinute: 14 * 60 + 30,
			appointmentReason: "ตรวจติดตามหลังฉีดวัคซีนเข็มกระตุ้น",
			bookingChannel: "COUNTER",
			bookingStatus: "CONFIRMED",
			confirmationStatus: "CONFIRMED",
			rescheduledFromAppointmentId: 119,
			rescheduledFromAppointmentNumber: "APT-202612-RC0119",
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
			appointmentReason: "ตรวจร่างกายเตรียมความพร้อมก่อนขูดหินปูน",
			bookingChannel: "COUNTER",
			bookingStatus: "COMPLETED",
			confirmationStatus: "CONFIRMED",
			services: [buildServiceSnapshot(5, 30)],
		}),
		createSeedAppointment({
			appointmentId: 115,
			appointmentNumber: "APT-202612-EM0115",
			petId: 178, // โอติส (สุนัข) — Walk-in EMERGENCY synced with ENC #2
			appointmentType: "CONSULTATION",
			appointmentDate: todayIso,
			startMinute: 9 * 60 + 30,
			endMinute: 10 * 60 + 15,
			appointmentReason: "ถูกรถเฉี่ยว มีแผลถลอกและหายใจเร็ว",
			bookingChannel: "COUNTER",
			bookingStatus: "IN_SERVICE",
			confirmationStatus: "CONFIRMED",
			source: "WALK_IN",
			priorityLevel: "EMERGENCY",
			internalNotes: "เคส Walk-in ฉุกเฉิน ส่งเข้าห้องตรวจทันที",
			services: [buildServiceSnapshot(1, 45)],
			inServiceAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 32),
			linkedEncounterId: 2,
			linkedEncounterNumber: "ENC-202612-WK0002",
			linkedEncounterStatus: "IN_PROGRESS",
		}),
		createSeedAppointment({
			appointmentId: 116,
			appointmentNumber: "APT-202612-WK0116",
			petId: 192, // ลัคกี้ (สุนัข) — Walk-in URGENT WAITING_RESULTS synced with ENC #3
			appointmentType: "CONSULTATION",
			appointmentDate: todayIso,
			startMinute: 9 * 60,
			endMinute: 9 * 60 + 45,
			appointmentReason: "อาเจียน 3 ครั้งและซึมไม่ทานอาหารตั้งแต่เมื่อคืน",
			bookingChannel: "COUNTER",
			bookingStatus: "IN_SERVICE",
			confirmationStatus: "CONFIRMED",
			source: "WALK_IN",
			priorityLevel: "URGENT",
			internalNotes: "กำลังรอผลตรวจทางห้องปฏิบัติการ",
			services: [buildServiceSnapshot(1, 45)],
			inServiceAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 5),
			linkedEncounterId: 3,
			linkedEncounterNumber: "ENC-202612-WK0003",
			linkedEncounterStatus: "WAITING_RESULTS",
		}),
		createSeedAppointment({
			appointmentId: 117,
			appointmentNumber: "APT-202612-WK0117",
			petId: 194, // ลูฟี่ — Walk-in NORMAL COMPLETED synced with ENC #4
			appointmentType: "HEALTH_CHECK",
			appointmentDate: todayIso,
			startMinute: 8 * 60 + 15,
			endMinute: 8 * 60 + 48,
			appointmentReason: "ตรวจสุขภาพประจำเดือนและชั่งน้ำหนัก",
			bookingChannel: "COUNTER",
			bookingStatus: "COMPLETED",
			confirmationStatus: "CONFIRMED",
			source: "WALK_IN",
			priorityLevel: "NORMAL",
			services: [buildServiceSnapshot(2, 33)],
			inServiceAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 20),
			completedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 48),
			linkedEncounterId: 4,
			linkedEncounterNumber: "ENC-202612-WK0004",
			linkedEncounterStatus: "CLOSED",
		}),
		createSeedAppointment({
			appointmentId: 118,
			appointmentNumber: "APT-202612-CN0118",
			petId: 176, // เฉาก๊วย — ยกเลิกนัด
			appointmentType: "CONSULTATION",
			appointmentDate: todayIso,
			startMinute: 15 * 60,
			endMinute: 15 * 60 + 30,
			appointmentReason: "ตรวจอาการไอแห้งตอนกลางคืน",
			bookingChannel: "PHONE",
			bookingStatus: "CANCELLED",
			confirmationStatus: "DECLINED",
			cancellationType: "OWNER_REQUEST",
			cancellationReason: "เจ้าของติดภารกิจต่างจังหวัด ขอนัดใหม่สัปดาห์หน้า",
			services: [buildServiceSnapshot(1, 30)],
		}),
		createSeedAppointment({
			appointmentId: 119,
			appointmentNumber: "APT-202612-RC0119",
			petId: 182, // โซเฟีย — ใบนัดเดิมที่ถูกเลื่อนไป 110
			appointmentType: "FOLLOW_UP",
			appointmentDate: todayIso,
			startMinute: 11 * 60 + 30,
			endMinute: 12 * 60,
			appointmentReason: "ตรวจติดตามหลังฉีดวัคซีนเข็มกระตุ้น (เลื่อนไปวันพรุ่งนี้)",
			bookingChannel: "COUNTER",
			bookingStatus: "RESCHEDULED",
			confirmationStatus: "CONFIRMED",
			rescheduledToAppointmentId: 110,
			rescheduledToAppointmentNumber: "APT-202612-LV0110",
			services: [buildServiceSnapshot(6, 30)],
		}),
		createSeedAppointment({
			appointmentId: 120,
			appointmentNumber: "APT-202612-OV0120",
			petId: 186, // โอริโอ้ — เลยกำหนดนัดเมื่อวาน
			appointmentType: "WOUND_CARE",
			appointmentDate: yesterdayIso,
			startMinute: 10 * 60,
			endMinute: 10 * 60 + 30,
			appointmentReason: "ทำแผลต่อเนื่องบริเวณอุ้งเท้าหน้า",
			bookingChannel: "PHONE",
			bookingStatus: "CONFIRMED",
			confirmationStatus: "CONFIRMED",
			internalNotes: "เลยวันนัดแล้วยังไม่ได้บันทึกเข้าตรวจ กรุณาเลื่อนนัดหรือบันทึกไม่มาตามนัด",
			services: [buildServiceSnapshot(6, 30)],
		}),
		createSeedAppointment({
			appointmentId: 121,
			appointmentNumber: "APT-202612-FU0121",
			petId: 191, // ซานตี้ — นัดล่วงหน้ารอยืนยัน
			appointmentType: "HEALTH_CHECK",
			appointmentDate: inTwoDaysIso,
			startMinute: 15 * 60,
			endMinute: 15 * 60 + 30,
			appointmentReason: "ตรวจสุขภาพแมวสูงอายุประจำครึ่งปี",
			bookingChannel: "LINE_OA",
			bookingStatus: "PENDING_CONFIRMATION",
			confirmationStatus: "PENDING",
			services: [buildServiceSnapshot(2, 30)],
		}),
	];
}

function buildSeedReminders(todayIso: string): AppointmentReminderItemDto[] {
	const sofia = resolveSeedParty(182);
	const coco = resolveSeedParty(185);
	const khaijiao = resolveSeedParty(188);
	const taWan = resolveSeedParty(189);
	const chaoKuai = resolveSeedParty(176);

	return [
		{
			reminderId: 1,
			appointmentId: 105,
			ownerId: sofia.ownerId,
			reminderType: "BEFORE_APPOINTMENT",
			channel: "LINE_OA",
			recipient: `${sofia.ownerName} (น้อง${sofia.petName})`,
			messageContent: `แจ้งเตือนนัดหมายฉีดวัคซีนน้อง${sofia.petName} วันนี้เวลา 11:00 น.`,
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
			channel: "PHONE",
			recipient: `${coco.ownerName} (${coco.ownerPhone})`,
			messageContent: "โทรยืนยันนัดหมายรอบเช้า ไม่รับสาย 2 ครั้ง จะโทรติดตามช่วงบ่ายอีกครั้ง",
			scheduledAt: buildBangkokIsoDateTime(todayIso, 9 * 60),
			sentAt: buildBangkokIsoDateTime(todayIso, 9 * 60 + 5),
			deliveryStatus: "FAILED",
			sentByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
			lastError: "ไม่มีผู้รับสาย",
			createdAt: buildBangkokIsoDateTime(todayIso, 9 * 60),
		},
		{
			reminderId: 3,
			appointmentId: 110,
			ownerId: sofia.ownerId,
			reminderType: "BEFORE_APPOINTMENT",
			channel: "LINE_OA",
			recipient: `${sofia.ownerName} (น้อง${sofia.petName})`,
			messageContent: `แจ้งเตือนนัดตรวจติดตามหลังฉีดวัคซีนน้อง${sofia.petName} วันพรุ่งนี้เวลา 14:00 น.`,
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
		{
			reminderId: 4,
			appointmentId: 103,
			ownerId: khaijiao.ownerId,
			reminderType: "BEFORE_APPOINTMENT",
			channel: "LINE_OA",
			recipient: `${khaijiao.ownerName} (น้อง${khaijiao.petName})`,
			messageContent: "ลูกค้าไม่ยินยอมรับแจ้งเตือนอัตโนมัติ",
			scheduledAt: buildBangkokIsoDateTime(todayIso, 8 * 60),
			sentAt: null,
			deliveryStatus: "BLOCKED_NO_CONSENT",
			sentByName: null,
			lastError: null,
			createdAt: buildBangkokIsoDateTime(todayIso, 8 * 60),
		},
		{
			reminderId: 5,
			appointmentId: 108,
			ownerId: taWan.ownerId,
			reminderType: "CONFIRMATION_FOLLOW_UP",
			channel: "PHONE",
			recipient: `${taWan.ownerName} (${taWan.ownerPhone})`,
			messageContent: "ลูกค้าแจ้งว่าติดธุระด่วน ขอเลื่อนนัดไปช่วงปลายสัปดาห์ ยังไม่ยืนยันวัน",
			scheduledAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 45),
			sentAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 45),
			deliveryStatus: "SENT",
			sentByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
			lastError: null,
			createdAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 45),
		},
		{
			reminderId: 6,
			appointmentId: 118,
			ownerId: chaoKuai.ownerId,
			reminderType: "APPOINTMENT_CANCELLATION",
			channel: "LINE_OA",
			recipient: `${chaoKuai.ownerName} (น้อง${chaoKuai.petName})`,
			messageContent: "แจ้งยืนยันการยกเลิกนัดหมาย APT-202612-CN0118 เรียบร้อยแล้ว",
			scheduledAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 5),
			sentAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 5),
			deliveryStatus: "DELIVERED",
			sentByName: APPOINTMENT_MOCK_STAFF_ACTOR_NAME,
			lastError: null,
			createdAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 5),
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
