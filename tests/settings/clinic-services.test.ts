import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import {
	SEED_CORE_SERVICE_CATALOGS,
	SEED_CORE_SERVICE_CATEGORIES,
	SEED_CORE_SERVICE_PRICES,
} from "#/client/caches/core/mocks/core.mock-seed";
import {
	createCoreServiceCatalog,
	createCoreServiceCategory,
	createCoreServicePrice,
	resetCoreMockStore,
	updateCoreServiceCatalog,
	updateCoreServiceCategory,
	updateCoreServicePriceStatus,
} from "#/client/caches/core/mocks/core.mock-store";
import {
	buildActivateServiceCatalogPayload,
	buildClinicServiceBrowserData,
	mapCreateFormValuesToInput,
} from "#/client/features/settings/clinic-services/helpers/clinic-services.helper";
import {
	detectActivePriceOverlapPreview,
	resolveEffectiveActivePrice,
	sortServicePriceHistory,
} from "#/client/features/settings/clinic-services/helpers/clinic-services-price.helper";
import {
	clinicServiceCreateFullSchema,
	clinicServiceDraftSchema,
	clinicServiceStep1Schema,
	clinicServiceStep2Schema,
	clinicServiceStep3Schema,
	createInitialClinicServiceValues,
} from "#/client/features/settings/clinic-services/models/clinic-services-create-form.model";
import {
	createServiceCatalogInputSchema,
	createServiceCategoryInputSchema,
	createServicePriceInputSchema,
	updateServiceCatalogInputSchema,
} from "#/shared/schemas/core/core-inputs.schema";

describe("clinic-services schemas, helpers, and core mock store", () => {
	afterEach(() => {
		resetCoreMockStore();
	});

	it("preserves backward compatibility for minimal appointments service inputs", () => {
		const categoryInput = createServiceCategoryInputSchema.parse({
			categoryName: "ตรวจตาเฉพาะทาง",
			description: null,
			parentCategoryId: 1,
		});
		assert.equal(categoryInput.categoryName, "ตรวจตาเฉพาะทาง");
		assert.equal(categoryInput.parentCategoryId, 1);

		const catalogInput = createServiceCatalogInputSchema.parse({
			serviceName: "ตรวจตาเบื้องต้น",
			serviceCategoryId: 1,
			defaultDurationMinutes: 30,
			initialUnitPrice: 350,
		});
		assert.equal(catalogInput.requiresAppointment, true);
		assert.equal(catalogInput.requiresVeterinarian, true);
		assert.equal(catalogInput.isTaxable, false);
		assert.equal(catalogInput.status, "ACTIVE");
	});

	it("creates and updates custom subcategories while guarding standard roots and cycles", async () => {
		const created = await createCoreServiceCategory({
			categoryName: "ฉีดวัคซีนลูกสุนัข",
			description: "โปรแกรมวัคซีนชุดแรก",
			parentCategoryId: 3,
			status: "ACTIVE",
		});
		assert.equal(created.parentCategoryId, 3);
		assert.ok(created.categoryCode.startsWith("CAT-CUS-"));

		const updated = await updateCoreServiceCategory({
			serviceCategoryId: created.serviceCategoryId,
			categoryName: "วัคซีนลูกสุนัขและแมว",
			description: "อัปเดตขอบเขต",
			parentCategoryId: 3,
			displayOrder: 45,
			status: "INACTIVE",
		});
		assert.equal(updated.categoryName, "วัคซีนลูกสุนัขและแมว");
		assert.equal(updated.status, "INACTIVE");
		assert.equal(updated.displayOrder, 45);

		await assert.rejects(() =>
			updateCoreServiceCategory({
				serviceCategoryId: 1,
				categoryName: "ตรวจรักษาทั่วไป",
				description: null,
				parentCategoryId: 2,
				displayOrder: 10,
				status: "ACTIVE",
			}),
		);
	});

	it("creates services with initial pricing and moves categories cleanly", async () => {
		const created = await createCoreServiceCatalog({
			serviceName: "ให้คำปรึกษาโภชนาการฟรี",
			serviceCategoryId: 1,
			description: "บริการแนะนำอาหารเบื้องต้น",
			defaultDurationMinutes: 15,
			preBufferMinutes: 0,
			postBufferMinutes: 5,
			requiresAppointment: true,
			requiresVeterinarian: false,
			isTaxable: false,
			status: "ACTIVE",
			initialUnitPrice: 0,
			initialPriceEffectiveFrom: "2026-12-01T00:00:00+07:00",
			initialPriceEffectiveTo: null,
			initialPriceStatus: "ACTIVE",
			initialPriceReason: "บริการแนะนำฟรี",
		});
		assert.equal(created.categoryCode, "CONSULTATION");
		assert.equal(created.isTaxable, false);

		const targetCategory = SEED_CORE_SERVICE_CATEGORIES.find(
			(cat) => cat.serviceCategoryId === 9,
		);
		assert.ok(targetCategory);

		const moved = await updateCoreServiceCatalog({
			serviceCatalogId: created.serviceCatalogId,
			serviceName: created.serviceName,
			serviceCategoryId: 9,
			description: created.description,
			defaultDurationMinutes: 20,
			preBufferMinutes: 5,
			postBufferMinutes: 5,
			requiresAppointment: true,
			requiresVeterinarian: false,
			isTaxable: true,
			status: "DISCONTINUED",
			displayOrder: 90,
		});
		assert.equal(moved.serviceCategoryId, 9);
		assert.equal(moved.categoryCode, targetCategory.categoryCode);
		assert.equal(moved.status, "DISCONTINUED");
	});

	it("handles append-only price revisions, auto-close overlaps, future conflicts, and status transitions", async () => {
		const createdService = await createCoreServiceCatalog({
			serviceName: "อัลตราซาวด์ช่องท้อง",
			serviceCategoryId: 8,
			description: null,
			defaultDurationMinutes: 45,
			preBufferMinutes: 5,
			postBufferMinutes: 10,
			requiresAppointment: true,
			requiresVeterinarian: true,
			isTaxable: true,
			status: "ACTIVE",
			initialUnitPrice: 1200,
			initialPriceEffectiveFrom: "2026-01-01T00:00:00+07:00",
			initialPriceEffectiveTo: null,
			initialPriceStatus: "ACTIVE",
			initialPriceReason: "ราคาเริ่มต้น",
		});

		const nextActive = await createCoreServicePrice({
			serviceCatalogId: createdService.serviceCatalogId,
			unitPrice: 1500,
			effectiveFrom: "2026-06-01T00:00:00+07:00",
			effectiveTo: null,
			status: "ACTIVE",
			priceReason: "ปรับราคาใหม่กลางปี",
			autoCloseActiveOverlap: true,
		});
		assert.equal(nextActive.unitPrice, 1500);
		assert.equal(nextActive.status, "ACTIVE");

		// Creating another ACTIVE price on or before existing active start is rejected
		await assert.rejects(() =>
			createCoreServicePrice({
				serviceCatalogId: createdService.serviceCatalogId,
				unitPrice: 1400,
				effectiveFrom: "2026-05-01T00:00:00+07:00",
				effectiveTo: null,
				status: "ACTIVE",
				priceReason: "ทับซ้อนย้อนหลัง",
				autoCloseActiveOverlap: true,
			}),
		);

		// Draft prices do not conflict and can be activated later
		const draftPrice = await createCoreServicePrice({
			serviceCatalogId: createdService.serviceCatalogId,
			unitPrice: 1650,
			effectiveFrom: "2027-01-01T00:00:00+07:00",
			effectiveTo: null,
			status: "DRAFT",
			priceReason: "แผนปรับราคาปีหน้า",
			autoCloseActiveOverlap: true,
		});
		assert.equal(draftPrice.status, "DRAFT");

		const activated = await updateCoreServicePriceStatus({
			servicePriceId: draftPrice.servicePriceId,
			status: "ACTIVE",
			autoCloseActiveOverlap: true,
		});
		assert.equal(activated.status, "ACTIVE");

		const cancelled = await updateCoreServicePriceStatus({
			servicePriceId: activated.servicePriceId,
			status: "CANCELLED",
			autoCloseActiveOverlap: true,
		});
		assert.equal(cancelled.status, "CANCELLED");

		const invalidRange = createServicePriceInputSchema.safeParse({
			serviceCatalogId: createdService.serviceCatalogId,
			unitPrice: 1000,
			effectiveFrom: "2026-06-10T00:00:00+07:00",
			effectiveTo: "2026-06-05T23:59:59+07:00",
			status: "ACTIVE",
			priceReason: null,
			autoCloseActiveOverlap: true,
		});
		assert.equal(invalidRange.success, false);
	});

	it("builds hierarchical category browser data, direct search hits, and price overlap previews", () => {
		const browserAll = buildClinicServiceBrowserData({
			categories: SEED_CORE_SERVICE_CATEGORIES,
			catalogs: SEED_CORE_SERVICE_CATALOGS,
			prices: SEED_CORE_SERVICE_PRICES,
			searchQuery: "",
			statusFilter: "ALL",
		});
		assert.equal(browserAll.isSearching, false);
		assert.equal(browserAll.serviceHits.length, 0);
		assert.ok(browserAll.rootNodes.length >= 11);

		const firstService = SEED_CORE_SERVICE_CATALOGS[0];
		assert.ok(firstService);
		const searchByService = buildClinicServiceBrowserData({
			categories: SEED_CORE_SERVICE_CATEGORIES,
			catalogs: SEED_CORE_SERVICE_CATALOGS,
			prices: SEED_CORE_SERVICE_PRICES,
			searchQuery: firstService.serviceName,
			statusFilter: "ALL",
		});
		assert.equal(searchByService.isSearching, true);
		assert.ok(
			searchByService.serviceHits.some(
				(hit) => hit.service.serviceCatalogId === firstService.serviceCatalogId,
			),
		);

		const activePrice = resolveEffectiveActivePrice(
			firstService.serviceCatalogId,
			SEED_CORE_SERVICE_PRICES,
		);
		assert.ok(activePrice);

		const previewAutoClose = detectActivePriceOverlapPreview({
			serviceCatalogId: firstService.serviceCatalogId,
			prices: SEED_CORE_SERVICE_PRICES,
			newEffectiveFromIso: "2030-01-01T00:00:00+07:00",
			newEffectiveToIso: null,
			newStatus: "ACTIVE",
		});
		assert.equal(previewAutoClose.kind, "auto-close");

		const previewDraft = detectActivePriceOverlapPreview({
			serviceCatalogId: firstService.serviceCatalogId,
			prices: SEED_CORE_SERVICE_PRICES,
			newEffectiveFromIso: "2020-01-01T00:00:00+07:00",
			newEffectiveToIso: null,
			newStatus: "DRAFT",
		});
		assert.equal(previewDraft.kind, "none");

		const sortedHistory = sortServicePriceHistory(
			firstService.serviceCatalogId,
			SEED_CORE_SERVICE_PRICES,
		);
		assert.ok(sortedHistory.length >= 1);
		assert.equal(sortedHistory[0]?.status, "ACTIVE");

		const draftCatalog = {
			...firstService,
			serviceCatalogId: 999,
			serviceName: "บริการฉบับร่างทดสอบ",
			status: "DRAFT" as const,
		};
		const filteredDrafts = buildClinicServiceBrowserData({
			categories: SEED_CORE_SERVICE_CATEGORIES,
			catalogs: [...SEED_CORE_SERVICE_CATALOGS, draftCatalog],
			prices: SEED_CORE_SERVICE_PRICES,
			searchQuery: "",
			statusFilter: "INACTIVE_OR_DRAFT",
		});
		assert.ok(
			filteredDrafts.serviceHits.some(
				(hit) => hit.service.serviceCatalogId === 999,
			),
		);
		assert.ok(
			filteredDrafts.rootNodes.some(
				(node) =>
					node.category.serviceCategoryId === firstService.serviceCategoryId,
			),
		);
	});

	it("validates 3-step create form schemas and maps payloads safely", () => {
		const initial = createInitialClinicServiceValues(2);
		assert.equal(initial.serviceCategoryId, "2");
		assert.equal(clinicServiceStep1Schema.safeParse(initial).success, true);
		assert.equal(clinicServiceStep2Schema.safeParse(initial).success, false);

		const validForm = {
			...initial,
			serviceName: "ตรวจเลือดพื้นฐาน CBC",
			defaultDurationMinutes: "20",
			preBufferMinutes: "5",
			postBufferMinutes: "5",
			displayOrder: "",
			initialUnitPrice: "450.50",
			effectiveFromDate: "2026-12-18",
			hasEffectiveEnd: false,
			effectiveToDate: "",
			initialPriceReason: "ราคามาตรฐาน",
		};
		assert.equal(clinicServiceStep2Schema.safeParse(validForm).success, true);
		assert.equal(clinicServiceStep3Schema.safeParse(validForm).success, true);
		assert.equal(
			clinicServiceCreateFullSchema.safeParse(validForm).success,
			true,
		);

		const activePayload = mapCreateFormValuesToInput(validForm, "ACTIVE");
		assert.equal(activePayload.displayOrder, undefined);
		assert.equal(activePayload.status, "ACTIVE");
		assert.equal(activePayload.initialUnitPrice, 450.5);
		assert.equal(activePayload.initialPriceStatus, "ACTIVE");
		assert.equal(activePayload.initialPriceEffectiveTo, null);

		const draftWithoutPrice = {
			...validForm,
			initialUnitPrice: "",
		};
		assert.equal(
			clinicServiceDraftSchema.safeParse(draftWithoutPrice).success,
			true,
		);
		const draftPayload = mapCreateFormValuesToInput(draftWithoutPrice, "DRAFT");
		assert.equal(draftPayload.status, "DRAFT");
		assert.equal(draftPayload.initialUnitPrice, undefined);

		const draftWithPricePayload = mapCreateFormValuesToInput(
			validForm,
			"DRAFT",
		);
		assert.equal(draftWithPricePayload.status, "DRAFT");
		assert.equal(draftWithPricePayload.initialUnitPrice, 450.5);
		assert.equal(draftWithPricePayload.initialPriceStatus, "DRAFT");

		const invalidStep3 = clinicServiceStep3Schema.safeParse({
			...validForm,
			hasEffectiveEnd: true,
			effectiveToDate: "2026-12-18",
		});
		assert.equal(invalidStep3.success, false);

		const draftCatalogItem = SEED_CORE_SERVICE_CATALOGS[0];
		assert.ok(draftCatalogItem);
		const activatePayload = buildActivateServiceCatalogPayload({
			...draftCatalogItem,
			status: "DRAFT",
		});
		assert.equal(activatePayload.status, "ACTIVE");
		assert.equal(
			updateServiceCatalogInputSchema.safeParse(activatePayload).success,
			true,
		);
	});
});
