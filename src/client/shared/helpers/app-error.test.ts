import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { classifyAppError, formatAppErrorTechnicalDetails } from "./app-error";

describe("classifyAppError", () => {
	it("maps FORBIDDEN RPC error to warning tone and home primary action", () => {
		const result = classifyAppError(new Error("[FORBIDDEN] Forbidden"), {
			includeStack: false,
		});

		assert.equal(result.kind, "forbidden");
		assert.equal(result.tone, "warning");
		assert.equal(result.primaryAction, "home");
		assert.equal(result.technicalCode, "FORBIDDEN");
		assert.equal(result.technicalMessage, "[FORBIDDEN] Forbidden");
		assert.equal(result.technicalStack, null);
	});

	it("maps UNAUTHORIZED RPC error to sign-in primary action", () => {
		const result = classifyAppError(
			new Error("[UNAUTHORIZED] Authentication required"),
			{ includeStack: false },
		);

		assert.equal(result.kind, "unauthorized");
		assert.equal(result.tone, "warning");
		assert.equal(result.primaryAction, "sign-in");
		assert.equal(result.technicalCode, "UNAUTHORIZED");
	});

	it("maps UPSTREAM_SERVICE_ERROR to negative tone and retry primary action", () => {
		const result = classifyAppError(
			new Error("[UPSTREAM_SERVICE_ERROR] Upstream timeout"),
			{ includeStack: false },
		);

		assert.equal(result.kind, "upstream");
		assert.equal(result.tone, "negative");
		assert.equal(result.primaryAction, "retry");
		assert.equal(result.technicalCode, "UPSTREAM_SERVICE_ERROR");
	});

	it("maps NOT_FOUND RPC error cleanly", () => {
		const result = classifyAppError(new Error("[NOT_FOUND] Missing entity"), {
			includeStack: false,
		});

		assert.equal(result.kind, "not-found");
		assert.equal(result.tone, "warning");
		assert.equal(result.primaryAction, "home");
		assert.equal(result.technicalCode, "NOT_FOUND");
	});

	it("uses Thai validation detail directly when present and falls back when English", () => {
		const thaiResult = classifyAppError(
			new Error("[CONFLICT] เบอร์โทรศัพท์นี้ถูกใช้งานแล้ว"),
			{ includeStack: false },
		);
		assert.equal(thaiResult.kind, "validation");
		assert.equal(thaiResult.description, "เบอร์โทรศัพท์นี้ถูกใช้งานแล้ว");

		const englishResult = classifyAppError(
			new Error("[DOMAIN_VALIDATION_ERROR] Invalid field"),
			{ includeStack: false },
		);
		assert.equal(englishResult.kind, "validation");
		assert.notEqual(englishResult.description, "Invalid field");
	});

	it("falls back to unexpected error for plain Errors and non-Error values", () => {
		const plainError = classifyAppError(new Error("Boom"), {
			includeStack: false,
		});
		assert.equal(plainError.kind, "unexpected");
		assert.equal(plainError.tone, "negative");
		assert.equal(plainError.technicalCode, null);
		assert.equal(plainError.technicalMessage, "Boom");

		const unknownValue = classifyAppError(
			{ reason: "unknown" },
			{
				includeStack: false,
			},
		);
		assert.equal(unknownValue.kind, "unexpected");
		assert.equal(unknownValue.technicalMessage, "Unknown error");
	});

	it("applies domain overrides while keeping technical diagnostics intact", () => {
		const result = classifyAppError(new Error("[FORBIDDEN] Forbidden"), {
			includeStack: false,
			overrides: {
				forbidden: {
					title: "คุณไม่มีสิทธิ์เข้าถึงข้อมูลสัตว์เลี้ยงรายนี้",
				},
			},
		});

		assert.equal(result.title, "คุณไม่มีสิทธิ์เข้าถึงข้อมูลสัตว์เลี้ยงรายนี้");
		assert.equal(result.technicalCode, "FORBIDDEN");
	});
});

describe("formatAppErrorTechnicalDetails", () => {
	it("formats code, message, path, and optional stack trace cleanly", () => {
		const error = new Error("[FORBIDDEN] Forbidden");
		const presentation = classifyAppError(error, { includeStack: true });
		const formatted = formatAppErrorTechnicalDetails(presentation, "/owners");

		assert.match(formatted, /^Code: FORBIDDEN/m);
		assert.match(formatted, /^Message: \[FORBIDDEN\] Forbidden/m);
		assert.match(formatted, /^Path: \/owners/m);
		assert.match(formatted, /^Stack:/m);
	});
});
