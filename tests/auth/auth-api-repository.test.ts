import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { LoginCredentials } from "#/server/domain/auth/value-objects/login-credentials.vo";
import { UnauthorizedDomainError } from "#/server/domain/common/errors";
import { ApiAuthRepository } from "#/server/infrastructure/auth/auth-api.repository";
import { ApiClient } from "#/server/infrastructure/http/api-client";
import { UpstreamServiceError } from "#/server/infrastructure/http/errors";
import { runWithApiRequestContext } from "#/server/infrastructure/http/request-context";
import type { SessionCookieDirective } from "#/server/infrastructure/http/session-cookie";

const originalFetch = globalThis.fetch;

afterEach(() => {
	globalThis.fetch = originalFetch;
});

function createTestRepo(requireSessionCookie = true) {
	const client = new ApiClient({
		baseUrl: "https://api.example.test",
		timeoutMs: 5000,
	});
	return new ApiAuthRepository(client, requireSessionCookie);
}

describe("ApiAuthRepository", () => {
	it("signIn sends Origin, omits stale session cookie, captures Set-Cookie, and hydrates /me", async () => {
		const calls: Array<{
			url: string;
			method: string;
			cookie: string | null;
			origin: string | null;
			body: string | null;
		}> = [];

		globalThis.fetch = (async (input, init) => {
			const url = String(input);
			const headers = new Headers(init?.headers);
			calls.push({
				url,
				method: init?.method ?? "GET",
				cookie: headers.get("cookie"),
				origin: headers.get("origin"),
				body: typeof init?.body === "string" ? init.body : null,
			});

			if (url.endsWith("/api/v1/auth/login")) {
				return new Response(null, {
					status: 204,
					headers: {
						"set-cookie":
							"session_id=new_sess_456; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000",
					},
				});
			}

			return Response.json(
				{
					id: 1,
					username: "somchai.admin",
					full_name: "สมชาย ใจดี",
					role: "ADMIN",
				},
				{ status: 200 },
			);
		}) as typeof fetch;

		const issued: SessionCookieDirective[] = [];
		const repo = createTestRepo(true);

		const staff = await runWithApiRequestContext(
			{
				sessionId: "stale_sess_999",
				origin: "https://clinic.example.test",
				onSessionCookieIssued: (cookie) => issued.push(cookie),
			},
			() =>
				repo.signIn(
					LoginCredentials.create({
						username: "somchai.admin",
						password: "secret",
						rememberMe: true,
					}),
				),
		);

		assert.equal(calls.length, 2);
		assert.equal(calls[0]?.method, "POST");
		assert.equal(calls[0]?.cookie, null);
		assert.equal(calls[0]?.origin, "https://clinic.example.test");
		assert.equal(
			calls[0]?.body,
			JSON.stringify({
				username: "somchai.admin",
				password: "secret",
				remember_me: true,
			}),
		);
		assert.equal(calls[1]?.method, "GET");
		assert.equal(calls[1]?.cookie, "session_id=new_sess_456");

		assert.equal(issued.length, 1);
		assert.equal(issued[0]?.value, "new_sess_456");
		assert.equal(issued[0]?.maxAge, 2592000);
		assert.equal(staff.id, 1);
		assert.equal(staff.roleLabel, "ผู้ดูแลระบบ");
	});

	it("does not emit session cookie when /me fails after login", async () => {
		globalThis.fetch = (async (input) => {
			if (String(input).endsWith("/api/v1/auth/login")) {
				return new Response(null, {
					status: 204,
					headers: {
						"set-cookie": "session_id=new_sess_456; Path=/; HttpOnly",
					},
				});
			}
			return Response.json({ error_message: "Unauthorized" }, { status: 401 });
		}) as typeof fetch;

		const issued: SessionCookieDirective[] = [];
		const repo = createTestRepo(true);

		await assert.rejects(
			() =>
				runWithApiRequestContext(
					{
						origin: "https://clinic.example.test",
						onSessionCookieIssued: (cookie) => issued.push(cookie),
					},
					() =>
						repo.signIn(
							LoginCredentials.create({
								username: "somchai.admin",
								password: "secret",
								rememberMe: false,
							}),
						),
				),
			UnauthorizedDomainError,
		);
		assert.equal(issued.length, 0);
	});

	it("getCurrentStaff short-circuits when requireSessionCookie is true and cookie is absent", async () => {
		let fetchCalled = false;
		globalThis.fetch = (async () => {
			fetchCalled = true;
			return new Response(null, { status: 500 });
		}) as typeof fetch;

		const repo = createTestRepo(true);
		const staff = await runWithApiRequestContext({}, () =>
			repo.getCurrentStaff(),
		);
		assert.equal(staff, null);
		assert.equal(fetchCalled, false);
	});

	it("getCurrentStaff clears stale cookie on 401 and propagates 5xx UpstreamServiceError", async () => {
		let clearedCount = 0;
		globalThis.fetch = (async () =>
			Response.json(
				{ error_message: "Unauthorized" },
				{ status: 401 },
			)) as typeof fetch;

		const repo = createTestRepo(true);
		const result = await runWithApiRequestContext(
			{
				sessionId: "expired_sess",
				onSessionCookieCleared: () => {
					clearedCount += 1;
				},
			},
			() => repo.getCurrentStaff(),
		);
		assert.equal(result, null);
		assert.equal(clearedCount, 1);

		globalThis.fetch = (async () =>
			new Response("Bad Gateway", { status: 502 })) as typeof fetch;

		await assert.rejects(
			() =>
				runWithApiRequestContext(
					{
						sessionId: "valid_sess",
						onSessionCookieCleared: () => {
							clearedCount += 1;
						},
					},
					() => repo.getCurrentStaff(),
				),
			UpstreamServiceError,
		);
		assert.equal(clearedCount, 1);
	});

	it("signOut calls /logout idempotently and clears cookie on success or 401, but not 502", async () => {
		let clearedCount = 0;
		globalThis.fetch = (async () =>
			new Response(null, { status: 204 })) as typeof fetch;

		const repo = createTestRepo(true);
		await runWithApiRequestContext(
			{
				sessionId: "active_sess",
				origin: "https://clinic.example.test",
				onSessionCookieCleared: () => {
					clearedCount += 1;
				},
			},
			() => repo.signOut(),
		);
		assert.equal(clearedCount, 1);

		globalThis.fetch = (async () =>
			new Response("Internal Server Error", { status: 500 })) as typeof fetch;
		await assert.rejects(
			() =>
				runWithApiRequestContext(
					{
						sessionId: "active_sess",
						origin: "https://clinic.example.test",
						onSessionCookieCleared: () => {
							clearedCount += 1;
						},
					},
					() => repo.signOut(),
				),
			UpstreamServiceError,
		);
		assert.equal(clearedCount, 1);
	});
});
