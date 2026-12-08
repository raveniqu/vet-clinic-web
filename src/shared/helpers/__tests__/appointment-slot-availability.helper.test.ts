import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type {
	AppointmentItemDto,
	VeterinarianScheduleExceptionDto,
	VetWorkScheduleDto,
} from "#/shared/schemas/appointments.schema";
import type { ClinicBusinessHourDto } from "#/shared/schemas/core.schema";
import { evaluateSlotAvailability } from "../appointment-slot-availability.helper";
import { buildBangkokIsoDateTime } from "../bangkok-time.helper";

const SAMPLE_DATE = "2026-12-08";

const BASE_BUSINESS_HOURS: readonly ClinicBusinessHourDto[] = [
	{
		businessHourId: 1,
		dayOfWeek: 2,
		sessionNumber: 1,
		openTime: "09:00",
		closeTime: "20:00",
		effectiveFrom: "2026-01-01",
		effectiveTo: null,
		status: "ACTIVE",
	},
];

const BASE_SCHEDULES: readonly VetWorkScheduleDto[] = [
	{
		scheduleId: 1,
		employeeId: 1,
		scheduleType: "RECURRING_WEEKLY",
		dayOfWeek: 2,
		workDate: null,
		startTime: "09:00",
		endTime: "18:00",
		effectiveFrom: "2026-01-01",
		effectiveTo: null,
		status: "ACTIVE",
		notes: null,
	},
	{
		scheduleId: 2,
		employeeId: 2,
		scheduleType: "RECURRING_WEEKLY",
		dayOfWeek: 2,
		workDate: null,
		startTime: "10:00",
		endTime: "18:00",
		effectiveFrom: "2026-01-01",
		effectiveTo: null,
		status: "ACTIVE",
		notes: null,
	},
];

const EXISTING_APPOINTMENT: AppointmentItemDto = {
	appointmentId: 1,
	appointmentNumber: "APT-202612-OP0001",
	rescheduledFromAppointmentId: null,
	rescheduledFromAppointmentNumber: null,
	rescheduledToAppointmentId: null,
	rescheduledToAppointmentNumber: null,
	ownerId: 101,
	ownerCode: "OWN-202611-CH0101",
	ownerName: "นายชาตรี สุขสันต์",
	ownerPhone: "0814529310",
	ownerLineId: null,
	ownerEmail: null,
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
	appointmentType: "CONSULTATION",
	appointmentDate: SAMPLE_DATE,
	scheduledStartAt: buildBangkokIsoDateTime(SAMPLE_DATE, 10 * 60),
	scheduledEndAt: buildBangkokIsoDateTime(SAMPLE_DATE, 10 * 60 + 45),
	veterinarianId: 1,
	appointmentReason: "ตรวจร่างกาย",
	bookingChannel: "COUNTER",
	bookingStatus: "CONFIRMED",
	confirmationStatus: "CONFIRMED",
	confirmedAt: null,
	cancellationType: null,
	cancellationReason: null,
	cancelledAt: null,
	cancelledByName: null,
	noShowMarkedAt: null,
	noShowNotes: null,
	internalNotes: null,
	services: [
		{
			serviceCatalogId: 1,
			serviceCodeSnapshot: "SRV-CON-001",
			serviceNameSnapshot: "ตรวจร่างกาย",
			durationMinutes: 45,
		},
	],
	linkedQueueEntryId: null,
	linkedQueueNumber: null,
	linkedFollowUpId: null,
	linkedVaccinePlanId: null,
	createdAt: buildBangkokIsoDateTime(SAMPLE_DATE, 8 * 60),
	updatedAt: buildBangkokIsoDateTime(SAMPLE_DATE, 8 * 60),
	createdByName: "เจ้าหน้าที่",
	updatedByName: null,
};

const SURGERY_BLOCK: VeterinarianScheduleExceptionDto = {
	scheduleExceptionId: 2,
	veterinarianId: 2,
	exceptionType: "SURGERY_BLOCK",
	exceptionDate: SAMPLE_DATE,
	startAt: buildBangkokIsoDateTime(SAMPLE_DATE, 14 * 60),
	endAt: buildBangkokIsoDateTime(SAMPLE_DATE, 16 * 60),
	reason: "กันเวลาผ่าตัด",
	status: "ACTIVE",
	createdAt: buildBangkokIsoDateTime(SAMPLE_DATE, 8 * 60),
	updatedAt: buildBangkokIsoDateTime(SAMPLE_DATE, 8 * 60),
	createdByName: "เจ้าหน้าที่",
};

describe("evaluateSlotAvailability (shared Domain 02 overlap & J-09 rules)", () => {
	it("blocks same-vet overlap and same-pet overlap while allowing concurrent visits with different vets", () => {
		const sameVetOverlap = evaluateSlotAvailability({
			appointmentDate: SAMPLE_DATE,
			startMinuteOfDay: 10 * 60 + 30,
			endMinuteOfDay: 11 * 60,
			veterinarianId: 1,
			petId: 202,
			appointmentType: "VACCINATION",
			businessHours: BASE_BUSINESS_HOURS,
			closures: [],
			workSchedules: BASE_SCHEDULES,
			approvedLeaves: [],
			scheduleExceptions: [],
			appointments: [EXISTING_APPOINTMENT],
		});
		assert.equal(sameVetOverlap.isAvailable, false);
		assert.ok(
			sameVetOverlap.hardConflicts.some((item) => item.code === "VET_OVERLAP"),
		);

		const samePetOverlap = evaluateSlotAvailability({
			appointmentDate: SAMPLE_DATE,
			startMinuteOfDay: 10 * 60 + 15,
			endMinuteOfDay: 10 * 60 + 45,
			veterinarianId: 2,
			petId: 201,
			appointmentType: "VACCINATION",
			businessHours: BASE_BUSINESS_HOURS,
			closures: [],
			workSchedules: BASE_SCHEDULES,
			approvedLeaves: [],
			scheduleExceptions: [],
			appointments: [EXISTING_APPOINTMENT],
		});
		assert.equal(samePetOverlap.isAvailable, false);
		assert.ok(
			samePetOverlap.hardConflicts.some((item) => item.code === "PET_OVERLAP"),
		);

		const differentVetDifferentPet = evaluateSlotAvailability({
			appointmentDate: SAMPLE_DATE,
			startMinuteOfDay: 10 * 60 + 15,
			endMinuteOfDay: 10 * 60 + 45,
			veterinarianId: 2,
			petId: 202,
			appointmentType: "VACCINATION",
			businessHours: BASE_BUSINESS_HOURS,
			closures: [],
			workSchedules: BASE_SCHEDULES,
			approvedLeaves: [],
			scheduleExceptions: [],
			appointments: [EXISTING_APPOINTMENT],
		});
		assert.equal(differentVetDifferentPet.isAvailable, true);
	});

	it("permits SURGERY and DENTAL bookings inside SURGERY_BLOCK while blocking routine consultations", () => {
		const routineInSurgeryBlock = evaluateSlotAvailability({
			appointmentDate: SAMPLE_DATE,
			startMinuteOfDay: 14 * 60,
			endMinuteOfDay: 14 * 60 + 30,
			veterinarianId: 2,
			petId: 202,
			appointmentType: "CONSULTATION",
			businessHours: BASE_BUSINESS_HOURS,
			closures: [],
			workSchedules: BASE_SCHEDULES,
			approvedLeaves: [],
			scheduleExceptions: [SURGERY_BLOCK],
			appointments: [],
		});
		assert.equal(routineInSurgeryBlock.isAvailable, false);
		assert.ok(
			routineInSurgeryBlock.hardConflicts.some(
				(item) => item.code === "VET_EXCEPTION_BLOCK",
			),
		);

		const surgeryInSurgeryBlock = evaluateSlotAvailability({
			appointmentDate: SAMPLE_DATE,
			startMinuteOfDay: 14 * 60,
			endMinuteOfDay: 15 * 60 + 30,
			veterinarianId: 2,
			petId: 202,
			appointmentType: "SURGERY",
			businessHours: BASE_BUSINESS_HOURS,
			closures: [],
			workSchedules: BASE_SCHEDULES,
			approvedLeaves: [],
			scheduleExceptions: [SURGERY_BLOCK],
			appointments: [],
		});
		assert.equal(surgeryInSurgeryBlock.isAvailable, true);

		const dentalInSurgeryBlock = evaluateSlotAvailability({
			appointmentDate: SAMPLE_DATE,
			startMinuteOfDay: 14 * 60,
			endMinuteOfDay: 15 * 60,
			veterinarianId: 2,
			petId: 203,
			appointmentType: "DENTAL",
			businessHours: BASE_BUSINESS_HOURS,
			closures: [],
			workSchedules: BASE_SCHEDULES,
			approvedLeaves: [],
			scheduleExceptions: [SURGERY_BLOCK],
			appointments: [],
		});
		assert.equal(dentalInSurgeryBlock.isAvailable, true);
	});
});
