import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { SEED_CORE_CLINIC_PROFILE } from "#/client/caches/core/mocks/core.mock-seed";
import {
	getCoreClinicProfile,
	getCoreClinicProfileSnapshot,
	resetCoreMockStore,
	updateCoreClinicProfile,
} from "#/client/caches/core/mocks/core.mock-store";
import {
	areClinicProfileFormValuesEqual,
	mapClinicProfileDtoToFormValues,
	mapFormValuesToUpdateClinicProfileInput,
	sanitizeVatRateInput,
} from "#/client/features/settings/clinic-profile/helpers/clinic-profile-form.helper";
import { clinicProfileFormSchema } from "#/client/features/settings/clinic-profile/models/clinic-profile-form.model";
import { updateClinicProfileInputSchema } from "#/shared/schemas/core/core-inputs.schema";

describe("clinic-profile form schema, mappers, and mock store", () => {
	afterEach(() => {
		resetCoreMockStore();
	});

	it("maps seeded DTO to form values and back to valid update payload", () => {
		const formValues = mapClinicProfileDtoToFormValues(
			SEED_CORE_CLINIC_PROFILE,
		);
		const parsedForm = clinicProfileFormSchema.safeParse(formValues);
		assert.equal(parsedForm.success, true);

		const payload = mapFormValuesToUpdateClinicProfileInput(formValues);
		const parsedInput = updateClinicProfileInputSchema.safeParse(payload);
		assert.equal(parsedInput.success, true);
		assert.equal(payload.clinicName, SEED_CORE_CLINIC_PROFILE.clinicName);
		assert.equal(payload.isVatRegistered, true);
		assert.equal(payload.defaultVatRate, 7);
	});

	it("rejects empty clinicName, invalid taxId/phone/postalCode, and invalid VAT rate when VAT is enabled", () => {
		const base = mapClinicProfileDtoToFormValues(SEED_CORE_CLINIC_PROFILE);
		const invalid = clinicProfileFormSchema.safeParse({
			...base,
			clinicName: "   ",
			taxId: "12345",
			isVatRegistered: true,
			defaultVatRate: "12.345",
			phoneNumber: "08123",
			postalCode: "400",
		});

		assert.equal(invalid.success, false);
		if (invalid.success) return;
		const paths = invalid.error.issues.map((issue) => issue.path[0]);
		assert.ok(paths.includes("clinicName"));
		assert.ok(paths.includes("taxId"));
		assert.ok(paths.includes("defaultVatRate"));
		assert.ok(paths.includes("phoneNumber"));
		assert.ok(paths.includes("postalCode"));
	});

	it("ignores defaultVatRate validation errors when VAT is unregistered and falls back safely in mapper", () => {
		const base = mapClinicProfileDtoToFormValues(SEED_CORE_CLINIC_PROFILE);
		const result = clinicProfileFormSchema.safeParse({
			...base,
			isVatRegistered: false,
			defaultVatRate: "",
		});

		assert.equal(result.success, true);
		const payload = mapFormValuesToUpdateClinicProfileInput({
			...base,
			isVatRegistered: false,
			defaultVatRate: "",
		});
		assert.equal(payload.isVatRegistered, false);
		assert.equal(payload.defaultVatRate, 7);

		const zeroPayload = mapFormValuesToUpdateClinicProfileInput({
			...base,
			isVatRegistered: true,
			defaultVatRate: "0",
		});
		assert.equal(zeroPayload.defaultVatRate, 0);
	});

	it("sanitizes VAT rate decimals to at most 2 digits and checks form equality", () => {
		assert.equal(sanitizeVatRateInput("7.567abc"), "7.56");
		assert.equal(sanitizeVatRateInput("10.5.2"), "10.52");

		const a = mapClinicProfileDtoToFormValues(SEED_CORE_CLINIC_PROFILE);
		const b = { ...a };
		assert.equal(areClinicProfileFormValuesEqual(a, b), true);
		assert.equal(
			areClinicProfileFormValuesEqual(a, { ...b, lineOaId: "@other" }),
			false,
		);
	});

	it("persists clinic profile edits in core mock store and resets cleanly", async () => {
		const updated = await updateCoreClinicProfile({
			clinicName: "คลินิกสัตวแพทย์ รักสัตว์",
			licenseNumber: "กท.999/2569",
			taxId: null,
			isVatRegistered: false,
			defaultVatRate: 7,
			phoneNumber: "0812345678",
			lineOaId: null,
			addressLine: "88/9 ถนนสุขุมวิท",
			subdistrict: "คลองตันเหนือ",
			district: "วัฒนา",
			province: "กรุงเทพมหานคร",
			postalCode: "10110",
		});

		assert.equal(updated.clinicName, "คลินิกสัตวแพทย์ รักสัตว์");
		assert.equal(updated.taxId, null);
		assert.equal(updated.isVatRegistered, false);
		assert.match(updated.updatedAt, /\+07:00$/);

		const snapshot = getCoreClinicProfileSnapshot();
		assert.equal(snapshot.clinicName, "คลินิกสัตวแพทย์ รักสัตว์");
		assert.equal((await getCoreClinicProfile()).postalCode, "10110");

		resetCoreMockStore();
		assert.equal(
			getCoreClinicProfileSnapshot().clinicName,
			SEED_CORE_CLINIC_PROFILE.clinicName,
		);
	});
});
