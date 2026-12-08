import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import {
	getAppointmentsWorkspaceSnapshotSync,
	resetAppointmentsMockStore,
} from "#/client/caches/appointments/appointments.mock-store";
import { addDaysToIsoDate } from "#/client/features/appointments/models/appointments-calendar.helpers";
import type { QueueEntryItem } from "#/client/features/appointments/models/queue.model";
import { searchAppointmentsAndQueues } from "../appointments-quick-search.helpers";

describe("appointments quick search helpers", () => {
	beforeEach(async () => {
		await resetAppointmentsMockStore();
	});

	it("returns default highlights bounded cleanly when query is empty", () => {
		const snapshot = getAppointmentsWorkspaceSnapshotSync();
		const queueEntries: QueueEntryItem[] = snapshot.queueEntries.map(
			(item) => ({
				...item,
				appointmentDetails: null,
				ownerContact: item.ownerPhone,
			}),
		);

		const result = searchAppointmentsAndQueues({
			query: "",
			todayIso: snapshot.referenceTodayIso,
			appointments: snapshot.appointments,
			queueEntries,
			vets: snapshot.vets,
		});

		assert.equal(result.isFiltered, false);
		assert.ok(result.hits.length > 0 && result.hits.length <= 8);
	});

	it("finds appointments across future/past dates and formatted phone digits", () => {
		const snapshot = getAppointmentsWorkspaceSnapshotSync();
		const queueEntries: QueueEntryItem[] = snapshot.queueEntries.map(
			(item) => ({
				...item,
				appointmentDetails: null,
				ownerContact: item.ownerPhone,
			}),
		);

		// Search by phone digits with dashes across today and future days
		const phoneResult = searchAppointmentsAndQueues({
			query: "081-452-9310",
			todayIso: snapshot.referenceTodayIso,
			appointments: snapshot.appointments,
			queueEntries,
			vets: snapshot.vets,
		});

		assert.equal(phoneResult.isFiltered, true);
		assert.ok(phoneResult.totalMatchedCount > 0);
		assert.ok(
			phoneResult.hits.some(
				(hit) =>
					hit.kind === "APPOINTMENT" &&
					hit.appointmentDate !== snapshot.referenceTodayIso,
			),
		);

		// Search by queue number
		const queueResult = searchAppointmentsAndQueues({
			query: "Q-001",
			todayIso: snapshot.referenceTodayIso,
			appointments: snapshot.appointments,
			queueEntries,
			vets: snapshot.vets,
		});

		assert.ok(
			queueResult.hits.some(
				(hit) => hit.kind === "QUEUE" && hit.codeLabel === "Q-001",
			),
		);
	});

	it("ranks upcoming active appointments before past or inactive dates", () => {
		const snapshot = getAppointmentsWorkspaceSnapshotSync();
		const queueEntries: QueueEntryItem[] = [];
		const yesterday = addDaysToIsoDate(snapshot.referenceTodayIso, -1);
		const tomorrow = addDaysToIsoDate(snapshot.referenceTodayIso, 1);
		const baseApt = snapshot.appointments[0];
		assert.ok(baseApt);

		const samplePast = {
			...baseApt,
			appointmentId: 9001,
			appointmentDate: yesterday,
			petName: "ดาวเทียมทดสอบ",
			bookingStatus: "COMPLETED" as const,
		};
		const sampleFuture = {
			...baseApt,
			appointmentId: 9002,
			appointmentDate: tomorrow,
			petName: "ดาวเทียมทดสอบ",
			bookingStatus: "CONFIRMED" as const,
		};

		const result = searchAppointmentsAndQueues({
			query: "ดาวเทียมทดสอบ",
			todayIso: snapshot.referenceTodayIso,
			appointments: [samplePast, sampleFuture],
			queueEntries,
			vets: snapshot.vets,
		});

		assert.equal(result.hits.length, 2);
		assert.equal(result.hits[0]?.kind, "APPOINTMENT");
		if (result.hits[0]?.kind === "APPOINTMENT") {
			assert.equal(result.hits[0].appointmentId, 9002);
		}
	});
});
