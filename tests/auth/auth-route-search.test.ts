import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resolvePostSignInPath } from "#/client/features/auth/models/auth-route-search.model";

describe("resolvePostSignInPath", () => {
	it("preserves safe internal paths with query strings", () => {
		assert.equal(resolvePostSignInPath("/owners"), "/owners");
		assert.equal(
			resolvePostSignInPath("/pets/1?tab=weights"),
			"/pets/1?tab=weights",
		);
		assert.equal(resolvePostSignInPath("/"), "/");
	});

	it("rejects external URLs and protocol-relative open redirects", () => {
		assert.equal(resolvePostSignInPath("https://evil.example/phish"), "/");
		assert.equal(resolvePostSignInPath("//evil.example/phish"), "/");
		assert.equal(resolvePostSignInPath("/\\evil.example"), "/");
		assert.equal(resolvePostSignInPath("javascript:alert(1)"), "/");
	});

	it("rejects /sign-in targets to prevent self-redirect loops", () => {
		assert.equal(resolvePostSignInPath("/sign-in"), "/");
		assert.equal(resolvePostSignInPath("/sign-in/"), "/");
		assert.equal(resolvePostSignInPath("/sign-in?redirect=%2Fowners"), "/");
	});
});
