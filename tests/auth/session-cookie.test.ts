import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { extractSessionCookieFromHeaders } from "#/server/infrastructure/http/session-cookie";

describe("extractSessionCookieFromHeaders", () => {
	it("parses session_id cookie value and attributes", () => {
		const singleHeaders = new Headers();
		singleHeaders.append("set-cookie", "other_cookie=abc; Path=/");
		singleHeaders.append(
			"set-cookie",
			"session_id=sess_token_123; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000",
		);

		const parsed = extractSessionCookieFromHeaders(singleHeaders, "session_id");
		assert.deepEqual(parsed, {
			value: "sess_token_123",
			maxAge: 2592000,
			expires: undefined,
			path: "/",
			httpOnly: true,
			sameSite: "lax",
		});
	});

	it("returns null for deletion directive (Max-Age=0 or empty value)", () => {
		const maxAgeZeroHeaders = new Headers();
		maxAgeZeroHeaders.append(
			"set-cookie",
			"session_id=old; Path=/; Max-Age=0; HttpOnly",
		);
		assert.equal(
			extractSessionCookieFromHeaders(maxAgeZeroHeaders, "session_id"),
			null,
		);

		const emptyHeaders = new Headers();
		emptyHeaders.append("set-cookie", "session_id=; Path=/; HttpOnly");
		assert.equal(
			extractSessionCookieFromHeaders(emptyHeaders, "session_id"),
			null,
		);
	});

	it("rejects unsafe cookie values containing whitespace", () => {
		const headers = new Headers();
		headers.append("set-cookie", "session_id=bad token; Path=/; HttpOnly");
		assert.equal(extractSessionCookieFromHeaders(headers, "session_id"), null);
	});

	it("parses Expires attribute when present", () => {
		const headers = new Headers();
		headers.append(
			"set-cookie",
			"session_id=sess_exp; Path=/; Expires=Wed, 21 Oct 2026 07:28:00 GMT; HttpOnly; SameSite=Strict",
		);

		const parsed = extractSessionCookieFromHeaders(headers, "session_id");
		assert.equal(parsed?.value, "sess_exp");
		assert.equal(parsed?.sameSite, "strict");
		assert.equal(parsed?.httpOnly, true);
		assert.equal(parsed?.expires?.toISOString(), "2026-10-21T07:28:00.000Z");
	});
});
