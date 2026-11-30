import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatTaxId } from "#/client/shared/helpers/formatters";

describe("formatTaxId", () => {
	it("preserves PDPA X mask characters from API list responses", () => {
		assert.equal(formatTaxId("106XXXXXX7296"), "1-06XX-XXXX7-29-6");
		assert.equal(formatTaxId("106xxxxxx7296"), "1-06XX-XXXX7-29-6");
	});

	it("formats full 13-digit tax IDs without altering digits", () => {
		assert.equal(formatTaxId("0105542073726"), "0-1055-42073-72-6");
		assert.equal(formatTaxId("1100500889211"), "1-1005-00889-21-1");
	});

	it("formats partial input while typing and caps at 13 tokens", () => {
		assert.equal(formatTaxId("1"), "1");
		assert.equal(formatTaxId("11005"), "1-1005");
		assert.equal(formatTaxId("1100500889"), "1-1005-00889");
		assert.equal(formatTaxId("110050088921"), "1-1005-00889-21");
		assert.equal(formatTaxId("110050088921199"), "1-1005-00889-21-1");
	});

	it("handles empty, null, and undefined inputs safely", () => {
		assert.equal(formatTaxId(""), "");
		assert.equal(formatTaxId(null), "");
		assert.equal(formatTaxId(undefined), "");
	});
});
