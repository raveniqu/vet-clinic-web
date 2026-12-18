import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resolveUpstreamOrigin } from "#/server/infrastructure/http/request-origin";

describe("resolveUpstreamOrigin", () => {
	it("prefers configured API_ORIGIN over local browser Origin header", () => {
		const origin = resolveUpstreamOrigin({
			configuredOrigin: "https://dev-vet-clinic-web.801900.xyz",
			headerOrigin: "http://127.0.0.1:3000",
			requestUrlOrigin: "http://127.0.0.1:3000",
		});

		assert.equal(origin, "https://dev-vet-clinic-web.801900.xyz");
	});

	it("falls back to request Origin header when configuredOrigin is unset or blank", () => {
		assert.equal(
			resolveUpstreamOrigin({
				configuredOrigin: undefined,
				headerOrigin: "https://dev-vet-clinic-web.801900.xyz",
				requestUrlOrigin: "http://127.0.0.1:3000",
			}),
			"https://dev-vet-clinic-web.801900.xyz",
		);

		assert.equal(
			resolveUpstreamOrigin({
				configuredOrigin: "   ",
				headerOrigin: "http://localhost:3000",
				requestUrlOrigin: "http://127.0.0.1:3000",
			}),
			"http://localhost:3000",
		);
	});

	it("falls back to requestUrlOrigin when both configuredOrigin and headerOrigin are absent", () => {
		assert.equal(
			resolveUpstreamOrigin({
				configuredOrigin: undefined,
				headerOrigin: undefined,
				requestUrlOrigin: "http://127.0.0.1:3000",
			}),
			"http://127.0.0.1:3000",
		);
	});
});
