import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import {
	cancelAppointmentInStore,
	checkInAppointmentInStore,
	completeEmergencyProfileInStore,
	createEmergencyQuickIntakeInStore,
	resetAppointmentsMockStore,
	sendAppointmentReminderInStore,
	transitionQueueStatusInStore,
} from "../appointments.mock-store";

describe("Unified Domain 02 mock store (Appointments + Queue SSOT)", () => {
	beforeEach(async () => {
		await resetAppointmentsMockStore();
	});

	it("checks in an appointment into WAITING queue and links queueNumber atomically", async () => {
		const res = await checkInAppointmentInStore({
			appointmentId: 1,
			priorityLevel: "NORMAL",
			notes: "นำสมุดพกมาด้วย",
			openEncounterImmediately: false,
		});

		assert.equal(res.queueEntry.entryType, "APPOINTMENT");
		assert.equal(res.queueEntry.queueStatus, "WAITING");
		assert.equal(res.appointment.bookingStatus, "CHECKED_IN");
		assert.equal(res.appointment.linkedQueueNumber, res.queueEntry.queueNumber);
	});

	it("supports P-02 fast-track check-in straight to IN_SERVICE with linked encounter", async () => {
		const res = await checkInAppointmentInStore({
			appointmentId: 1,
			priorityLevel: "URGENT",
			notes: null,
			openEncounterImmediately: true,
		});

		assert.equal(res.queueEntry.queueStatus, "IN_SERVICE");
		assert.equal(res.appointment.bookingStatus, "IN_SERVICE");
		assert.ok(res.queueEntry.linkedEncounter);
		assert.equal(res.queueEntry.linkedEncounter.encounterStatus, "IN_PROGRESS");

		const done = await transitionQueueStatusInStore({
			queueEntryId: res.queueEntry.queueEntryId,
			targetStatus: "COMPLETED",
		});
		const syncedAppointment = done.snapshot.appointments.find(
			(a) => a.appointmentId === 1,
		);
		assert.equal(syncedAppointment?.bookingStatus, "COMPLETED");
		assert.equal(done.queueEntry.linkedEncounter?.encounterStatus, "CLOSED");
	});

	it("creates J-10 emergency quick intake with EMERGENCY_MINIMAL flag", async () => {
		const res = await createEmergencyQuickIntakeInStore({
			existingPetId: null,
			ownerName: "คุณวิชัย ทดสอบ",
			phoneNumber: "0812223344",
			petName: "เจ้าดำ",
			speciesGroup: "CANINE",
			visitReason: "ชักเกร็งเฉียบพลัน",
			verbalPrivacyAccepted: true,
			veterinarianId: null,
			notes: null,
			openEncounterImmediately: false,
		});

		assert.equal(res.queueEntry.priorityLevel, "EMERGENCY");
		assert.equal(res.queueEntry.registrationCompleteness, "EMERGENCY_MINIMAL");
		assert.equal(res.queueEntry.queueStatus, "WAITING");

		const completed = await completeEmergencyProfileInStore({
			ownerId: res.queueEntry.ownerId,
			petId: res.queueEntry.petId,
			lastName: "สมบูรณ์แล้ว",
			taxId: "1100500999888",
			dateOfBirth: "1990-05-10",
			gender: "MALE",
			addressLine: "88/12 ซ.สุขุมวิท 55",
			subdistrict: "คลองตันเหนือ",
			district: "วัฒนา",
			province: "กรุงเทพมหานคร",
			postalCode: "10110",
			appointmentConsent: true,
		});
		const syncedOwner = completed.owners.find(
			(o) => o.ownerId === res.queueEntry.ownerId,
		);
		const syncedQueue = completed.queueEntries.find(
			(q) => q.queueEntryId === res.queueEntry.queueEntryId,
		);
		assert.equal(syncedOwner?.registrationCompleteness, "COMPLETE");
		assert.equal(syncedQueue?.registrationCompleteness, "COMPLETE");
		assert.equal(syncedQueue?.ownerAppointmentConsent, true);
	});

	it("enforces PDPA APPOINTMENT consent guard and returns recall on cancel", async () => {
		// Appointment 3 belongs to owner 106 (appointmentConsent = false)
		const blocked = await sendAppointmentReminderInStore({
			appointmentId: 3,
			reminderType: "CONFIRMATION_FOLLOW_UP",
			channel: "LINE_OA",
			messageContent: "แจ้งเตือนทดสอบ",
		});
		assert.equal(blocked.reminder.deliveryStatus, "BLOCKED_NO_CONSENT");

		// Appointment 1 links to vaccinePlanId = 1; cancelling unlinks it
		const cancelled = await cancelAppointmentInStore({
			appointmentId: 1,
			cancellationType: "OWNER_REQUEST",
			cancellationReason: "เจ้าของติดธุระด่วน",
			sendCancellationNotice: false,
			noticeChannel: "PHONE",
		});
		assert.equal(cancelled.appointment.bookingStatus, "CANCELLED");
		const unlinkedPlan = cancelled.snapshot.vaccinePlans.find(
			(plan) => plan.vaccinationPlanId === 1,
		);
		assert.equal(unlinkedPlan?.linkedAppointmentId, null);
	});
});
