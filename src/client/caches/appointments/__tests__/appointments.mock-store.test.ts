import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import {
	ACTIVE_CONFLICT_STATUSES,
	evaluateSlotAvailability,
} from "#/shared/helpers/appointment-slot-availability.helper";
import { getBangkokMinuteOfDay } from "#/shared/helpers/bangkok-time.helper";
import { appointmentsWorkspaceSnapshotSchema } from "#/shared/schemas/appointments.schema";
import {
	buildSeedCoreClinicClosures,
	SEED_CORE_CLINIC_BUSINESS_HOURS,
} from "../../core/core.mock-seed";
import {
	cancelAppointmentInStore,
	checkInAppointmentInStore,
	completeEmergencyProfileInStore,
	createAppointmentInStore,
	createEmergencyQuickIntakeInStore,
	getAppointmentsWorkspaceSnapshotSync,
	reassignAppointmentVetInStore,
	rescheduleAppointmentInStore,
	resetAppointmentsMockStore,
	sendAppointmentReminderInStore,
	transitionQueueStatusInStore,
	updateAppointmentInStore,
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

	it("validates entire expanded seed snapshot against appointmentsWorkspaceSnapshotSchema and avoids ID collisions", async () => {
		const snapshot = getAppointmentsWorkspaceSnapshotSync();
		const parsed = appointmentsWorkspaceSnapshotSchema.parse(snapshot);

		assert.ok(parsed.owners.length >= 12);
		assert.ok(parsed.pets.length >= 19);
		assert.ok(parsed.appointments.length >= 30);
		assert.ok(parsed.queueEntries.length >= 11);
		assert.ok(parsed.followUps.length >= 7);
		assert.ok(parsed.vaccinePlans.length >= 8);
		assert.ok(parsed.reminders.length >= 7);

		// Creating a new quick intake after seed expansion must allocate non-colliding IDs
		const quickIntake = await createEmergencyQuickIntakeInStore({
			existingPetId: null,
			ownerName: "คุณทดสอบ หลังขยายข้อมูล",
			phoneNumber: "0890001122",
			petName: "เจ้าจิ๊ด",
			speciesGroup: "AVIAN",
			visitReason: "บาดเจ็บปีกขวา",
			verbalPrivacyAccepted: true,
			veterinarianId: null,
			notes: null,
			openEncounterImmediately: false,
		});

		assert.ok(quickIntake.queueEntry.ownerId > 112);
		assert.ok(quickIntake.queueEntry.petId > 219);
		assert.ok(quickIntake.queueEntry.queueEntryId > 11);
	});

	it("keeps zero same-vet or same-pet double-bookings across active seed appointments", () => {
		const snapshot = getAppointmentsWorkspaceSnapshotSync();
		const activeApts = snapshot.appointments.filter((apt) =>
			ACTIVE_CONFLICT_STATUSES.has(apt.bookingStatus),
		);

		for (let i = 0; i < activeApts.length; i++) {
			for (let j = i + 1; j < activeApts.length; j++) {
				const a = activeApts[i];
				const b = activeApts[j];
				if (!a || !b || a.appointmentDate !== b.appointmentDate) continue;
				const aStart = getBangkokMinuteOfDay(a.scheduledStartAt);
				const aEnd = getBangkokMinuteOfDay(a.scheduledEndAt);
				const bStart = getBangkokMinuteOfDay(b.scheduledStartAt);
				const bEnd = getBangkokMinuteOfDay(b.scheduledEndAt);
				const overlaps = aStart < bEnd && bStart < aEnd;
				if (!overlaps) continue;
				assert.notEqual(
					a.petId,
					b.petId,
					`Pet overlap between Apt ${a.appointmentId} and Apt ${b.appointmentId}`,
				);
				if (a.veterinarianId !== null && b.veterinarianId !== null) {
					assert.notEqual(
						a.veterinarianId,
						b.veterinarianId,
						`Vet overlap between Apt ${a.appointmentId} and Apt ${b.appointmentId}`,
					);
				}
			}
		}

		// Appointment 6 (SURGERY in SURGERY_BLOCK) must evaluate cleanly as valid
		const apt6 = snapshot.appointments.find((a) => a.appointmentId === 6);
		assert.ok(apt6);
		const evalApt6 = evaluateSlotAvailability({
			appointmentDate: apt6.appointmentDate,
			startMinuteOfDay: getBangkokMinuteOfDay(apt6.scheduledStartAt),
			endMinuteOfDay: getBangkokMinuteOfDay(apt6.scheduledEndAt),
			veterinarianId: apt6.veterinarianId,
			petId: apt6.petId,
			petStatus: apt6.petStatus,
			appointmentType: apt6.appointmentType,
			ignoreAppointmentId: apt6.appointmentId,
			businessHours: SEED_CORE_CLINIC_BUSINESS_HOURS,
			closures: buildSeedCoreClinicClosures(snapshot.referenceTodayIso),
			workSchedules: snapshot.workSchedules,
			approvedLeaves: snapshot.approvedLeaves,
			scheduleExceptions: snapshot.scheduleExceptions,
			appointments: snapshot.appointments,
		});
		assert.equal(evalApt6.isAvailable, true);
	});

	it("blocks double-booking across create, update, reschedule, and reassign in store", async () => {
		const snapshot = getAppointmentsWorkspaceSnapshotSync();
		const apt1 = snapshot.appointments.find((a) => a.appointmentId === 1);
		const apt2 = snapshot.appointments.find((a) => a.appointmentId === 2);
		const apt16 = snapshot.appointments.find((a) => a.appointmentId === 16);
		assert.ok(apt1 && apt2 && apt16);

		// Create overlapping Vet 1's Apt 1 (11:00-11:30)
		await assert.rejects(() =>
			createAppointmentInStore({
				ownerId: 102,
				petId: 202,
				appointmentType: "CONSULTATION",
				appointmentDate: apt1.appointmentDate,
				scheduledStartAt: apt1.scheduledStartAt,
				scheduledEndAt: apt1.scheduledEndAt,
				veterinarianId: apt1.veterinarianId,
				appointmentReason: "ทดสอบนัดซ้อนหมอ",
				bookingChannel: "COUNTER",
				internalNotes: null,
				confirmImmediately: false,
				linkedFollowUpId: null,
				linkedVaccinePlanId: null,
				services: [
					{
						serviceCatalogId: 1,
						serviceCodeSnapshot: "SRV-CON-001",
						serviceNameSnapshot: "ตรวจร่างกาย",
						durationMinutes: 30,
					},
				],
			}),
		);

		// Create overlapping same pet (ม็อคค่า 201) with different vet at Apt 1's time
		await assert.rejects(() =>
			createAppointmentInStore({
				ownerId: 101,
				petId: 201,
				appointmentType: "CONSULTATION",
				appointmentDate: apt1.appointmentDate,
				scheduledStartAt: apt1.scheduledStartAt,
				scheduledEndAt: apt1.scheduledEndAt,
				veterinarianId: 3,
				appointmentReason: "ทดสอบนัดซ้อนสัตว์",
				bookingChannel: "COUNTER",
				internalNotes: null,
				confirmImmediately: false,
				linkedFollowUpId: null,
				linkedVaccinePlanId: null,
				services: [
					{
						serviceCatalogId: 1,
						serviceCodeSnapshot: "SRV-CON-001",
						serviceNameSnapshot: "ตรวจร่างกาย",
						durationMinutes: 30,
					},
				],
			}),
		);

		// Reschedule Apt 1 into Apt 2 (10:00-10:45 Vet 1)
		await assert.rejects(() =>
			rescheduleAppointmentInStore({
				appointmentId: 1,
				newAppointmentDate: apt2.appointmentDate,
				newScheduledStartAt: apt2.scheduledStartAt,
				newScheduledEndAt: apt2.scheduledEndAt,
				newVeterinarianId: apt2.veterinarianId,
				rescheduleNotes: null,
				resetConfirmationToPending: false,
				sendReminderUpdate: false,
				reminderChannel: "LINE_OA",
			}),
		);

		// Update Apt 18 (15:00-15:45 Vet 1) by switching veterinarian to Vet 2 (busy with Apt 6 SURGERY 14:00-16:00)
		await assert.rejects(() =>
			updateAppointmentInStore({
				appointmentId: 18,
				appointmentType: "MEDICAL_TREATMENT",
				veterinarianId: 2,
				appointmentReason: "ทดสอบสลับหมอทับเวลาผ่าตัด",
				bookingChannel: "PHONE",
				internalNotes: null,
				services: [
					{
						serviceCatalogId: 8,
						serviceCodeSnapshot: "SRV-MED-001",
						serviceNameSnapshot: "ให้น้ำเกลือ",
						durationMinutes: 45,
					},
				],
			}),
		);

		// Reassign Apt 3 (11:30-12:00 Vet 1) to Vet 3 (busy with Apt 19 11:30-12:00)
		await assert.rejects(() =>
			reassignAppointmentVetInStore({
				appointmentId: 3,
				newVeterinarianId: 3,
				reason: null,
				sendNoticeIfConsented: false,
				noticeChannel: "LINE_OA",
			}),
		);
	});
});
