import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
	petsSearchParamsSchema,
	recordPetWeightInputSchema,
	registerPetInputSchema,
} from "../pets.schema";

describe("Pets shared Zod contracts", () => {
	it("coerces blank optional strings to null on registerPetInputSchema", () => {
		const parsed = registerPetInputSchema.parse({
			ownerId: 1,
			name: "มะลิ",
			speciesId: 1,
			breedId: null,
			sex: "FEMALE",
			reproductiveStatus: "INTACT",
			dateOfBirth: null,
			isEstimatedDateOfBirth: false,
			color: "   ",
			temperament: "DOCILE",
			microchipNumber: null,
			initialAllergyHistory: "  ",
			initialMedicalHistory: "  ",
			registrationWeightKg: 4.5,
		});

		assert.equal(parsed.color, null);
		assert.equal(parsed.initialAllergyHistory, null);
		assert.equal(parsed.initialMedicalHistory, null);
		assert.equal(parsed.registrationWeightKg, 4.5);
	});

	it("rejects estimated DOB flag when dateOfBirth is null", () => {
		const result = registerPetInputSchema.safeParse({
			ownerId: 1,
			name: "มะลิ",
			speciesId: 1,
			breedId: null,
			sex: "UNKNOWN",
			reproductiveStatus: "UNKNOWN",
			dateOfBirth: null,
			isEstimatedDateOfBirth: true,
			color: null,
			temperament: "DOCILE",
			microchipNumber: null,
		});

		assert.equal(result.success, false);
	});

	it("validates weight recording bounds up to 9999.999 kg", () => {
		const ok = recordPetWeightInputSchema.safeParse({
			petId: 1,
			newWeightKg: 9999.999,
			measuredAt: null,
		});
		const tooHeavy = recordPetWeightInputSchema.safeParse({
			petId: 1,
			newWeightKg: 10000,
			measuredAt: null,
		});

		assert.equal(ok.success, true);
		assert.equal(tooHeavy.success, false);
	});

	it("parses pets search query parameters with ownerId coercion", () => {
		const parsed = petsSearchParamsSchema.parse({
			page: "2",
			limit: "20",
			ownerId: "5",
			search: "  มะลิ  ",
		});

		assert.equal(parsed.page, 2);
		assert.equal(parsed.limit, 20);
		assert.equal(parsed.ownerId, 5);
		assert.equal(parsed.search, "มะลิ");
		assert.equal(parsed.sort, "id:desc");
	});
});
