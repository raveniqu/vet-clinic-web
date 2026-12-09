import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
	checkInAppointmentInputSchema,
	createAppointmentInputSchema,
	createEmergencyQuickIntakeInputSchema,
	createWalkInQueueInputSchema,
	rescheduleAppointmentInputSchema,
} from "../appointments.schema";

describe("Appointments & Queue shared Zod contracts", () => {
	it("accepts 15-second emergency quick intake with 4 critical fields and verbal PDPA", () => {
		const parsed = createEmergencyQuickIntakeInputSchema.parse({
			ownerName: "คุณเอก ภานุวัฒน์",
			phoneNumber: "0891112233",
			petName: "เฉาก๊วย",
			speciesGroup: "CANINE",
			visitReason: "รถเฉี่ยว หายใจหอบ เลือดออก",
			verbalPrivacyAccepted: true,
			openEncounterImmediately: true,
		});

		assert.equal(parsed.existingPetId, null);
		assert.equal(parsed.veterinarianId, null);
		assert.equal(parsed.openEncounterImmediately, true);
	});

	it("rejects emergency quick intake without verbal PDPA acceptance", () => {
		const result = createEmergencyQuickIntakeInputSchema.safeParse({
			ownerName: "คุณเอก",
			phoneNumber: "0891112233",
			petName: "เฉาก๊วย",
			speciesGroup: "CANINE",
			visitReason: "อุบัติเหตุ",
			verbalPrivacyAccepted: false,
		});

		assert.equal(result.success, false);
	});

	it("validates check-in appointment defaults and fast-track flag", () => {
		const parsed = checkInAppointmentInputSchema.parse({
			appointmentId: 12,
			openEncounterImmediately: true,
		});

		assert.equal(parsed.priorityLevel, "NORMAL");
		assert.equal(parsed.notes, null);
		assert.equal(parsed.openEncounterImmediately, true);
	});

	it("rejects appointment creation when scheduledEndAt <= scheduledStartAt", () => {
		const result = createAppointmentInputSchema.safeParse({
			ownerId: 1,
			petId: 1,
			appointmentType: "VACCINATION",
			appointmentDate: "2026-12-09",
			scheduledStartAt: "2026-12-09T10:30:00+07:00",
			scheduledEndAt: "2026-12-09T10:30:00+07:00",
			veterinarianId: 1,
			appointmentReason: "ฉีดวัคซีนรวมเข็ม 2",
			bookingChannel: "LINE_OA",
			services: [
				{
					serviceCatalogId: 1,
					serviceCodeSnapshot: "SRV-VAC-001",
					serviceNameSnapshot: "วัคซีนรวมสุนัข 5 โรค",
					durationMinutes: 30,
				},
			],
		});

		assert.equal(result.success, false);
	});

	it("supports walk-in discriminated modes and reschedule time guard", () => {
		const walkIn = createWalkInQueueInputSchema.parse({
			mode: "EXISTING_PET",
			petId: 101,
			visitReason: "อาเจียน 3 ครั้ง",
		});
		assert.equal(walkIn.priorityLevel, "NORMAL");
		assert.equal(walkIn.openEncounterImmediately, false);

		const badReschedule = rescheduleAppointmentInputSchema.safeParse({
			appointmentId: 5,
			newAppointmentDate: "2026-12-10",
			newScheduledStartAt: "2026-12-10T14:00:00+07:00",
			newScheduledEndAt: "2026-12-10T13:30:00+07:00",
			newVeterinarianId: 1,
		});
		assert.equal(badReschedule.success, false);
	});
});
