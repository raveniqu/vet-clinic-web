import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
	getPastDaysBangkokStartIsoDateTime,
	getTodayBangkokIsoDate,
	ownersSearchParamsSchema,
} from "./owners.schema";

describe("Bangkok date helpers for Owners queries", () => {
	it("computes rolling 7-day start boundary in Asia/Bangkok across month and UTC day boundaries", () => {
		// 2026-12-01T18:00:00Z is 2026-12-02 01:00:00+07:00 in Bangkok
		const reference = new Date("2026-12-01T18:00:00.000Z");
		assert.equal(getTodayBangkokIsoDate(reference), "2026-12-02");

		const createdFrom = getPastDaysBangkokStartIsoDateTime(6, reference);
		assert.equal(createdFrom, "2026-11-26T00:00:00+07:00");

		const parsed = ownersSearchParamsSchema.safeParse({ createdFrom });
		assert.equal(parsed.success, true);
	});

	it("handles year boundary rollover cleanly", () => {
		const newYearBangkok = new Date("2027-01-03T05:00:00.000Z");
		assert.equal(
			getPastDaysBangkokStartIsoDateTime(6, newYearBangkok),
			"2026-12-28T00:00:00+07:00",
		);
	});

	it("rejects invalid negative or non-integer daysAgo", () => {
		assert.throws(() => getPastDaysBangkokStartIsoDateTime(-1), RangeError);
		assert.throws(() => getPastDaysBangkokStartIsoDateTime(1.5), RangeError);
	});
});
