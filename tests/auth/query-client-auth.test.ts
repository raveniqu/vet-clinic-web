import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { authKeys } from "#/client/caches/auth/keys";
import { createQueryClient } from "#/client/caches/global";
import type { AuthenticatedStaffDto } from "#/shared/schemas/auth/auth-responses.schema";

describe("createQueryClient UNAUTHORIZED handling", () => {
	it("clears auth currentStaff cache to null when any query fails with UNAUTHORIZED", async () => {
		const queryClient = createQueryClient();
		const seedStaff: AuthenticatedStaffDto = {
			staffId: 1,
			username: "somchai.admin",
			fullName: "สมชาย ใจดี",
			role: "ADMIN",
			roleLabel: "ผู้ดูแลระบบ",
		};
		queryClient.setQueryData(authKeys.currentStaff(), seedStaff);

		await assert.rejects(
			() =>
				queryClient.fetchQuery({
					queryKey: ["owners", "test-unauthorized"],
					queryFn: async () => {
						throw new Error(
							"[UNAUTHORIZED] Authentication required. Please sign in.",
						);
					},
					retry: false,
				}),
			/UNAUTHORIZED/,
		);

		assert.equal(queryClient.getQueryData(authKeys.currentStaff()), null);
	});
});
