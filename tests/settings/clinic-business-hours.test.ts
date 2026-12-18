import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { SEED_CORE_CLINIC_BUSINESS_HOURS } from "#/client/caches/core/mocks/core.mock-seed";
import {
	createCoreClinicClosure,
	getCoreScheduleConfigSnapshot,
	resetCoreMockStore,
	updateCoreClinicBusinessHour,
	updateCoreClinicClosure,
	updateCoreClinicClosureStatus,
} from "#/client/caches/core/mocks/core.mock-store";
import {
	createInitialClosureFormValues,
	describeClosureSchedule,
	filterAndSortClosures,
	mapClosureDtoToFormValues,
	mapClosureFormValuesToPayload,
	sortBusinessHoursForDisplay,
	validateClosureFormValues,
} from "#/client/features/settings/clinic-business-hours/helpers/clinic-business-hours.helper";
import {
	getClinicBusinessIntervalsForDate,
	getClinicClosureOccurrencesForDate,
} from "#/client/shared/helpers/appointment-slot-availability.helper";
import {
	createClinicClosureInputSchema,
	updateClinicBusinessHourInputSchema,
} from "#/shared/schemas/core/core-inputs.schema";

describe("clinic-business-hours schemas, helpers, mock store, and schedule integration", () => {
	afterEach(() => {
		resetCoreMockStore();
	});

	it("validates business hour and closure input schemas", () => {
		const invalidHours = updateClinicBusinessHourInputSchema.safeParse({
			businessHourId: 1,
			dayOfWeek: 1,
			openTime: "18:00",
			closeTime: "09:00",
			isOpen: true,
		});
		assert.equal(invalidHours.success, false);

		const validClosedDay = updateClinicBusinessHourInputSchema.safeParse({
			businessHourId: 1,
			dayOfWeek: 1,
			openTime: "09:00",
			closeTime: "20:00",
			isOpen: false,
		});
		assert.equal(validClosedDay.success, true);

		const invalidClosureRange = createClinicClosureInputSchema.safeParse({
			closureType: "MAINTENANCE",
			closureName: "ปิดซ่อม",
			closureReason: null,
			startAt: "2026-12-25T12:00:00+07:00",
			endAt: "2026-12-25T09:00:00+07:00",
			isRecurring: false,
			recurrenceRule: null,
		});
		assert.equal(invalidClosureRange.success, false);

		const missingRecurrenceRule = createClinicClosureInputSchema.safeParse({
			closureType: "PUBLIC_HOLIDAY",
			closureName: "วันปีใหม่",
			closureReason: null,
			startAt: "2027-01-01T00:00:00+07:00",
			endAt: "2027-01-01T23:59:00+07:00",
			isRecurring: true,
			recurrenceRule: null,
		});
		assert.equal(missingRecurrenceRule.success, false);
	});

	it("toggles isOpen in core mock store while preserving stored hours and syncing appointment availability", async () => {
		// 2026-12-21 is a Monday (dayOfWeek = 1)
		const initialMondayIntervals = getClinicBusinessIntervalsForDate(
			"2026-12-21",
			getCoreScheduleConfigSnapshot().businessHours,
		);
		assert.equal(initialMondayIntervals.length, 1);

		const closedMonday = await updateCoreClinicBusinessHour({
			businessHourId: 1,
			dayOfWeek: 1,
			openTime: "09:00",
			closeTime: "20:00",
			isOpen: false,
		});
		assert.equal(closedMonday.isOpen, false);
		assert.equal(closedMonday.openTime, "09:00");
		assert.equal(closedMonday.closeTime, "20:00");

		const closedIntervals = getClinicBusinessIntervalsForDate(
			"2026-12-21",
			getCoreScheduleConfigSnapshot().businessHours,
		);
		assert.equal(closedIntervals.length, 0);

		const reopenedMonday = await updateCoreClinicBusinessHour({
			businessHourId: 1,
			dayOfWeek: 1,
			openTime: "10:00",
			closeTime: "19:30",
			isOpen: true,
		});
		assert.equal(reopenedMonday.isOpen, true);
		const reopenedIntervals = getClinicBusinessIntervalsForDate(
			"2026-12-21",
			getCoreScheduleConfigSnapshot().businessHours,
		);
		assert.equal(reopenedIntervals.length, 1);
		assert.equal(reopenedIntervals[0]?.startMinute, 10 * 60);
		assert.equal(reopenedIntervals[0]?.endMinute, 19 * 60 + 30);
	});

	it("creates ONCE & YEARLY closures, supports inline update, soft-cancels cleanly, and resets", async () => {
		const timedClosure = await createCoreClinicClosure(
			mapClosureFormValuesToPayload({
				...createInitialClosureFormValues("2026-12-24"),
				closureType: "MAINTENANCE",
				closureName: "ล้างเครื่องปรับอากาศ",
				closureReason: "ปิดบริการช่วงเช้า",
				isAllDay: false,
				startTime: "09:00",
				endTime: "12:00",
			}),
		);
		assert.equal(timedClosure.isRecurring, false);
		assert.equal(timedClosure.recurrenceRule, null);

		const occurrencesOn24th = getClinicClosureOccurrencesForDate(
			"2026-12-24",
			getCoreScheduleConfigSnapshot().closures,
		);
		assert.ok(
			occurrencesOn24th.some(
				(occ) => occ.closure.closureId === timedClosure.closureId,
			),
		);

		const yearlyClosure = await createCoreClinicClosure(
			mapClosureFormValuesToPayload({
				...createInitialClosureFormValues("2026-05-01"),
				closureType: "PUBLIC_HOLIDAY",
				closureName: "วันแรงงานและหยุดยาว",
				startDate: "2026-05-01",
				endDate: "2026-05-03",
				frequencyMode: "YEARLY",
				isAllDay: true,
			}),
		);
		assert.equal(yearlyClosure.isRecurring, true);
		assert.deepEqual(yearlyClosure.recurrenceRule, {
			freq: "YEARLY",
			interval: 1,
			bymonth: [5],
			bymonthday: [1, 2, 3],
			until: null,
		});

		const nextYearMatch = getClinicClosureOccurrencesForDate(
			"2027-05-02",
			getCoreScheduleConfigSnapshot().closures,
		);
		assert.ok(
			nextYearMatch.some(
				(occ) => occ.closure.closureId === yearlyClosure.closureId,
			),
		);

		const updatedTimed = await updateCoreClinicClosure({
			closureId: timedClosure.closureId,
			...mapClosureFormValuesToPayload({
				...mapClosureDtoToFormValues(timedClosure),
				closureName: "ล้างแอร์และฆ่าเชื้อห้องตรวจ",
			}),
		});
		assert.equal(updatedTimed.closureName, "ล้างแอร์และฆ่าเชื้อห้องตรวจ");

		const cancelled = await updateCoreClinicClosureStatus({
			closureId: updatedTimed.closureId,
			status: "CANCELLED",
		});
		assert.equal(cancelled.status, "CANCELLED");

		const afterCancelOccurrences = getClinicClosureOccurrencesForDate(
			"2026-12-24",
			getCoreScheduleConfigSnapshot().closures,
		);
		assert.equal(
			afterCancelOccurrences.some(
				(occ) => occ.closure.closureId === updatedTimed.closureId,
			),
			false,
		);

		await assert.rejects(() =>
			updateCoreClinicClosure({
				closureId: cancelled.closureId,
				closureType: cancelled.closureType,
				closureName: "แก้หลังยกเลิก",
				closureReason: null,
				startAt: cancelled.startAt,
				endAt: cancelled.endAt,
				isRecurring: false,
				recurrenceRule: null,
			}),
		);

		resetCoreMockStore();
		const resetSnapshot = getCoreScheduleConfigSnapshot();
		assert.equal(resetSnapshot.businessHours.length, 7);
		assert.equal(resetSnapshot.closures.length, 2);
	});

	it("sorts weekdays Sunday-first, validates closure forms, maps DTO round-trips, and filters lists", () => {
		const ordered = sortBusinessHoursForDisplay(
			SEED_CORE_CLINIC_BUSINESS_HOURS,
		);
		assert.deepEqual(
			ordered.map((item) => item.dayOfWeek),
			[7, 1, 2, 3, 4, 5, 6],
		);

		const baseValues = createInitialClosureFormValues("2026-12-20");
		const missingNameResult = validateClosureFormValues(baseValues);
		assert.equal(missingNameResult.isValid, false);
		assert.ok(missingNameResult.errors.closureName);

		const crossMonthYearlyResult = validateClosureFormValues({
			...baseValues,
			closureName: "วันปีใหม่",
			startDate: "2026-12-30",
			endDate: "2027-01-02",
			frequencyMode: "YEARLY",
		});
		assert.equal(crossMonthYearlyResult.isValid, false);
		assert.ok(crossMonthYearlyResult.errors.endDate);

		const invalidTimeResult = validateClosureFormValues({
			...baseValues,
			closureName: "อบรมพนักงาน",
			isAllDay: false,
			startTime: "15:00",
			endTime: "13:00",
		});
		assert.equal(invalidTimeResult.isValid, false);
		assert.ok(invalidTimeResult.errors.endTime);

		const snapshotClosures = getCoreScheduleConfigSnapshot().closures;
		const songkran = snapshotClosures.find((c) => c.closureId === 2);
		assert.ok(songkran);
		const songkranForm = mapClosureDtoToFormValues(songkran);
		assert.equal(songkranForm.frequencyMode, "YEARLY");
		assert.equal(songkranForm.isAllDay, true);
		assert.ok(describeClosureSchedule(songkran).includes("ของทุกปี"));

		const listWithCancelled = [
			...snapshotClosures,
			{ ...songkran, closureId: 99, status: "CANCELLED" as const },
		];
		assert.equal(
			filterAndSortClosures(listWithCancelled, "ACTIVE_ONLY").length,
			2,
		);
		assert.equal(filterAndSortClosures(listWithCancelled, "ALL").length, 3);
	});
});
