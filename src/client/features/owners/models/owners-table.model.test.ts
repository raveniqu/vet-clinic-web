import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { OwnerListItem } from "#/shared/schemas/owners.schema";
import { selectLatestOwners } from "./owners-table.model";

function makeMockOwner(
	ownerId: number,
	createdAt: string,
	firstName = `ลูกค้า ${ownerId}`,
): OwnerListItem {
	return {
		ownerType: "INDIVIDUAL",
		ownerId,
		ownerCode: `OWN-20261120-${String(ownerId).padStart(4, "0")}`,
		prefix: "MR",
		firstName,
		lastName: "ทดสอบ",
		phoneNumber: "0812345678",
		lineId: null,
		email: null,
		taxId: "123XXXXXX4567",
		acquisitionChannel: "WALK_IN",
		defaultAddress: null,
		consents: {
			privacyPolicy: true,
			appointment: false,
		},
		createdAt,
	};
}

describe("selectLatestOwners", () => {
	it("sorts owners newest-first and caps to 3 items even when upstream returns 10", () => {
		const ascTenOwners = Array.from({ length: 10 }, (_, index) =>
			makeMockOwner(
				index + 1,
				`2025-11-${String(20 + Math.floor(index / 4)).padStart(2, "0")}T10:0${index % 4}:00.000Z`,
			),
		);
		const originalOrderIds = ascTenOwners.map((owner) => owner.ownerId);

		const result = selectLatestOwners(ascTenOwners, 3);

		assert.deepEqual(
			result.map((owner) => owner.ownerId),
			[10, 9, 8],
		);
		assert.deepEqual(
			ascTenOwners.map((owner) => owner.ownerId),
			originalOrderIds,
		);
	});

	it("breaks equal createdAt timestamps by descending ownerId", () => {
		const sameTimeOwners = [
			makeMockOwner(11, "2026-12-02T10:00:00.000Z"),
			makeMockOwner(15, "2026-12-02T10:00:00.000Z"),
			makeMockOwner(13, "2026-12-02T10:00:00.000Z"),
			makeMockOwner(12, "2026-12-02T10:00:00.000Z"),
		];

		const result = selectLatestOwners(sameTimeOwners, 3);

		assert.deepEqual(
			result.map((owner) => owner.ownerId),
			[15, 13, 12],
		);
	});

	it("returns empty array when limit <= 0 or input is empty", () => {
		assert.deepEqual(selectLatestOwners([], 3), []);
		assert.deepEqual(
			selectLatestOwners([makeMockOwner(1, "2026-12-02T10:00:00.000Z")], 0),
			[],
		);
	});
});

