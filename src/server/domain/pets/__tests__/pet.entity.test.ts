import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
	UnprocessableEntityDomainError,
	ValidationDomainError,
} from "#/server/domain/common/errors";
import { Pet } from "../entities/pet.entity";
import { MicrochipNumber } from "../value-objects/microchip-number.vo";
import { PetCalendarDate } from "../value-objects/pet-calendar-date.vo";
import { PetCode } from "../value-objects/pet-code.vo";
import { WeightKg } from "../value-objects/weight-kg.vo";

describe("Pet domain invariants and value objects", () => {
	it("creates a Pet with normalized fields and ACTIVE status", () => {
		const pet = Pet.create({
			ownerId: 1,
			name: "  มะลิ  ",
			speciesId: 1,
			breedId: 2,
			sex: "FEMALE",
			reproductiveStatus: "INTACT",
			dateOfBirth: PetCalendarDate.createPastOrToday("2023-05-14"),
			isEstimatedDateOfBirth: false,
			color: "   ",
			temperament: "DOCILE",
			microchipNumber: MicrochipNumber.create("900118000123456"),
			initialAllergyHistory: "  ไม่มีประวัติแพ้ยา ",
			initialMedicalHistory: "   ",
			registrationWeightKg: WeightKg.create(4.25),
		});

		assert.equal(pet.name, "มะลิ");
		assert.equal(pet.status, "ACTIVE");
		assert.equal(pet.color, null);
		assert.equal(pet.initialAllergyHistory, "ไม่มีประวัติแพ้ยา");
		assert.equal(pet.initialMedicalHistory, null);
		assert.equal(pet.registrationWeightKg?.value, 4.25);
		assert.equal(pet.microchipNumber?.value, "900118000123456");
		assert.equal(pet.pullDomainEvents().length, 1);
	});

	it("rejects isEstimatedDateOfBirth = true when dateOfBirth is null", () => {
		assert.throws(
			() =>
				Pet.create({
					ownerId: 1,
					name: "ถุงทอง",
					speciesId: 2,
					breedId: null,
					sex: "MALE",
					reproductiveStatus: "UNKNOWN",
					dateOfBirth: null,
					isEstimatedDateOfBirth: true,
					color: null,
					temperament: "DOCILE",
					microchipNumber: null,
					initialAllergyHistory: null,
					initialMedicalHistory: null,
					registrationWeightKg: null,
				}),
			UnprocessableEntityDomainError,
		);
	});

	it("validates WeightKg bounds and decimal precision", () => {
		assert.equal(WeightKg.create(9999.999).value, 9999.999);
		assert.equal(WeightKg.create(0.005).value, 0.005);
		assert.throws(() => WeightKg.create(0), UnprocessableEntityDomainError);
		assert.throws(() => WeightKg.create(-1), UnprocessableEntityDomainError);
		assert.throws(() => WeightKg.create(10000), UnprocessableEntityDomainError);
		assert.throws(
			() => WeightKg.create(12.3456),
			UnprocessableEntityDomainError,
		);
	});

	it("validates PetCalendarDate against impossible and future dates", () => {
		assert.throws(
			() => PetCalendarDate.create("2025-02-30"),
			ValidationDomainError,
		);
		assert.throws(
			() =>
				PetCalendarDate.createPastOrToday("2099-01-01", new Date("2026-06-01")),
			UnprocessableEntityDomainError,
		);
	});

	it("validates MicrochipNumber and PetCode formats", () => {
		assert.throws(
			() => MicrochipNumber.create("12345"),
			UnprocessableEntityDomainError,
		);
		assert.equal(
			PetCode.create("PET-202612-AB0001").value,
			"PET-202612-AB0001",
		);
		assert.throws(() => PetCode.create("INVALID"), ValidationDomainError);
	});

	it("prepares an update entity cleanly with valid petId", () => {
		const updated = Pet.prepareForUpdate(7, {
			ownerId: 2,
			name: "ถุงเงิน",
			speciesId: 2,
			breedId: null,
			sex: "MALE",
			reproductiveStatus: "NEUTERED",
			dateOfBirth: null,
			isEstimatedDateOfBirth: false,
			color: "ขาว-ดำ",
			temperament: "NERVOUS",
			microchipNumber: null,
		});

		assert.equal(updated.id, 7);
		assert.equal(updated.name, "ถุงเงิน");
		assert.equal(updated.color, "ขาว-ดำ");
	});
});
