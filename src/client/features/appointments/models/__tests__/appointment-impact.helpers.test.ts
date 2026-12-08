import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import {
	getAppointmentsWorkspaceSnapshotSync,
	resetAppointmentsMockStore,
} from "#/client/caches/appointments/appointments.mock-store";
import {
	buildSeedCoreClinicClosures,
	SEED_CORE_CLINIC_BUSINESS_HOURS,
} from "#/client/caches/core/core.mock-seed";
import { addDaysToIsoDate } from "#/client/features/appointments/models/appointments-calendar.helpers";
import { findAllImpactedAppointments } from "../appointment-impact.helpers";

describe("appointment impact detection helpers (J-03)", () => {
	beforeEach(async () => {
		await resetAppointmentsMockStore();
	});

	it("detects J-03 seed appointments overlapping vet approved leave without false-flagging surgery blocks", () => {
		const snapshot = getAppointmentsWorkspaceSnapshotSync();
		const impacted = findAllImpactedAppointments({
			todayIso: snapshot.referenceTodayIso,
			appointments: snapshot.appointments,
			vets: snapshot.vets,
			businessHours: SEED_CORE_CLINIC_BUSINESS_HOURS,
			closures: buildSeedCoreClinicClosures(snapshot.referenceTodayIso),
			workSchedules: snapshot.workSchedules,
			approvedLeaves: snapshot.approvedLeaves,
			scheduleExceptions: snapshot.scheduleExceptions,
		});

		const impactedIds = impacted.map((item) => item.appointment.appointmentId);
		assert.deepEqual(impactedIds, [8, 9]);
		assert.equal(impacted[0]?.impactKind, "VET_LEAVE");
		assert.equal(impacted[1]?.impactKind, "VET_LEAVE");
		assert.equal(impacted[1]?.appointment.ownerAppointmentConsent, false);
		assert.ok(
			impacted[0]?.availableReplacementVets.every(
				(vet) => vet.veterinarianId !== 2,
			),
		);
	});

	it("flags clinic closure conflicts with zero replacement vets and closure cancel default", () => {
		const snapshot = getAppointmentsWorkspaceSnapshotSync();
		const tomorrowIso = addDaysToIsoDate(snapshot.referenceTodayIso, 1);

		const impacted = findAllImpactedAppointments({
			todayIso: snapshot.referenceTodayIso,
			appointments: snapshot.appointments,
			vets: snapshot.vets,
			businessHours: SEED_CORE_CLINIC_BUSINESS_HOURS,
			closures: [
				{
					closureId: 99,
					closureType: "SPECIAL_CLOSURE",
					closureName: "ปิดปรับปรุงระบบไฟฟ้า",
					closureReason: "งดรับบริการตลอดวัน",
					startAt: `${tomorrowIso}T00:00:00+07:00`,
					endAt: `${tomorrowIso}T23:59:59+07:00`,
					status: "ACTIVE",
				},
			],
			workSchedules: snapshot.workSchedules,
			approvedLeaves: snapshot.approvedLeaves,
			scheduleExceptions: snapshot.scheduleExceptions,
		});

		const closureImpacted = impacted.filter(
			(item) => item.impactKind === "CLINIC_CLOSURE",
		);
		assert.ok(closureImpacted.length >= 2);
		assert.equal(closureImpacted[0]?.availableReplacementVets.length, 0);
		assert.equal(
			closureImpacted[0]?.suggestedCancellationType,
			"CLINIC_CLOSURE",
		);
	});

	it("detects NO_BOOKING_SLOT schedule exception overlapping active consultation", () => {
		const snapshot = getAppointmentsWorkspaceSnapshotSync();
		const targetApt = snapshot.appointments.find(
			(item) => item.appointmentId === 10,
		);
		assert.ok(targetApt);

		const impacted = findAllImpactedAppointments({
			todayIso: snapshot.referenceTodayIso,
			appointments: snapshot.appointments,
			vets: snapshot.vets,
			businessHours: SEED_CORE_CLINIC_BUSINESS_HOURS,
			closures: buildSeedCoreClinicClosures(snapshot.referenceTodayIso),
			workSchedules: snapshot.workSchedules,
			approvedLeaves: [],
			scheduleExceptions: [
				{
					scheduleExceptionId: 77,
					veterinarianId: targetApt.veterinarianId ?? 1,
					exceptionType: "NO_BOOKING_SLOT",
					exceptionDate: targetApt.appointmentDate,
					startAt: targetApt.scheduledStartAt,
					endAt: targetApt.scheduledEndAt,
					reason: "ติดภารกิจฉุกเฉินนอกคลินิก",
					status: "ACTIVE",
					createdAt: `${snapshot.referenceTodayIso}T08:00:00+07:00`,
					updatedAt: `${snapshot.referenceTodayIso}T08:00:00+07:00`,
					createdByName: "ผู้ดูแลระบบ",
				},
			],
		});

		assert.ok(
			impacted.some(
				(item) =>
					item.appointment.appointmentId === 10 &&
					item.impactKind === "SCHEDULE_BLOCK",
			),
		);
	});
});
