import {
	getNowBangkokIsoDateTime,
	getTodayBangkokIsoDate,
} from "#/shared/helpers/bangkok-date.helper";
import type {
	CreateServiceCatalogInput,
	CreateServiceCategoryInput,
	UpdateClinicProfileInput,
} from "#/shared/schemas/core/core-inputs.schema";
import {
	createServiceCatalogInputSchema,
	createServiceCategoryInputSchema,
	updateClinicProfileInputSchema,
} from "#/shared/schemas/core/core-inputs.schema";
import type {
	ClinicProfileDto,
	ClinicScheduleConfigDto,
	ServiceCatalogItemDto,
	ServiceCategoryDto,
	ServicePriceDto,
} from "#/shared/schemas/core/core-responses.schema";
import { clinicProfileSchema } from "#/shared/schemas/core/core-responses.schema";
import {
	buildSeedCoreClinicClosures,
	SEED_CORE_CLINIC_BUSINESS_HOURS,
	SEED_CORE_CLINIC_PROFILE,
	SEED_CORE_SERVICE_CATALOGS,
	SEED_CORE_SERVICE_CATEGORIES,
	SEED_CORE_SERVICE_PRICES,
} from "./core.mock-seed";

const MOCK_CLINIC_PROFILE_SAVE_DELAY_MS = 350;

function normalizeNullableString(value: string | null): string | null {
	if (value === null) return null;
	const trimmed = value.trim();
	return trimmed.length > 0 ? trimmed : null;
}

interface CoreMockState {
	clinicProfile: ClinicProfileDto;
	categories: ServiceCategoryDto[];
	catalogs: ServiceCatalogItemDto[];
	prices: ServicePriceDto[];
	nextCategoryId: number;
	nextCatalogId: number;
	nextPriceId: number;
}

function createInitialCoreMockState(): CoreMockState {
	return {
		clinicProfile: { ...SEED_CORE_CLINIC_PROFILE },
		categories: [...SEED_CORE_SERVICE_CATEGORIES],
		catalogs: [...SEED_CORE_SERVICE_CATALOGS],
		prices: [...SEED_CORE_SERVICE_PRICES],
		nextCategoryId: 100,
		nextCatalogId: 1000,
		nextPriceId: 1000,
	};
}

let coreMockState: CoreMockState = createInitialCoreMockState();

export function getCoreCategoriesSnapshot(): readonly ServiceCategoryDto[] {
	return coreMockState.categories;
}

export function getCoreCatalogsSnapshot(): readonly ServiceCatalogItemDto[] {
	return coreMockState.catalogs;
}

export function getCorePricesSnapshot(): readonly ServicePriceDto[] {
	return coreMockState.prices;
}

export function getCoreClinicProfileSnapshot(): ClinicProfileDto {
	return { ...coreMockState.clinicProfile };
}

export async function getCoreClinicProfile(): Promise<ClinicProfileDto> {
	return getCoreClinicProfileSnapshot();
}

export async function updateCoreClinicProfile(
	rawInput: UpdateClinicProfileInput,
): Promise<ClinicProfileDto> {
	const parsed = updateClinicProfileInputSchema.parse(rawInput);

	await new Promise((resolve) => {
		setTimeout(resolve, MOCK_CLINIC_PROFILE_SAVE_DELAY_MS);
	});

	const updated = clinicProfileSchema.parse({
		clinicName: parsed.clinicName.trim(),
		licenseNumber: normalizeNullableString(parsed.licenseNumber),
		taxId: normalizeNullableString(parsed.taxId),
		isVatRegistered: parsed.isVatRegistered,
		defaultVatRate: Number(parsed.defaultVatRate.toFixed(2)),
		phoneNumber: normalizeNullableString(parsed.phoneNumber),
		lineOaId: normalizeNullableString(parsed.lineOaId),
		addressLine: normalizeNullableString(parsed.addressLine),
		subdistrict: normalizeNullableString(parsed.subdistrict),
		district: normalizeNullableString(parsed.district),
		province: normalizeNullableString(parsed.province),
		postalCode: normalizeNullableString(parsed.postalCode),
		createdAt: coreMockState.clinicProfile.createdAt,
		updatedAt: getNowBangkokIsoDateTime(),
	});

	coreMockState = {
		...coreMockState,
		clinicProfile: updated,
	};

	return { ...updated };
}

export function getCoreScheduleConfigSnapshot(): ClinicScheduleConfigDto {
	return {
		businessHours: [...SEED_CORE_CLINIC_BUSINESS_HOURS],
		closures: [...buildSeedCoreClinicClosures()],
	};
}

export async function listCoreServiceCategories(): Promise<
	readonly ServiceCategoryDto[]
> {
	return [...coreMockState.categories];
}

export async function listCoreServiceCatalogs(): Promise<
	readonly ServiceCatalogItemDto[]
> {
	return [...coreMockState.catalogs];
}

export async function listCoreServicePrices(): Promise<
	readonly ServicePriceDto[]
> {
	return [...coreMockState.prices];
}

export async function getCoreClinicScheduleConfig(): Promise<ClinicScheduleConfigDto> {
	return getCoreScheduleConfigSnapshot();
}

export async function createCoreServiceCategory(
	rawInput: CreateServiceCategoryInput,
): Promise<ServiceCategoryDto> {
	const parsed = createServiceCategoryInputSchema.parse(rawInput);
	const normalizedName = parsed.categoryName.trim().toLowerCase();

	const duplicate = coreMockState.categories.find(
		(cat) => cat.categoryName.trim().toLowerCase() === normalizedName,
	);
	if (duplicate) {
		throw new Error(`หมวดบริการ "${duplicate.categoryName}" มีอยู่ในระบบแล้ว`);
	}

	const parentCategory = coreMockState.categories.find(
		(cat) => cat.serviceCategoryId === parsed.parentCategoryId,
	);
	if (!parentCategory) {
		throw new Error("ไม่พบหมวดหมู่หลักที่เลือก");
	}

	const nextId = coreMockState.nextCategoryId;
	const created: ServiceCategoryDto = {
		serviceCategoryId: nextId,
		categoryCode: `CAT-CUS-${String(nextId).padStart(4, "0")}`,
		categoryName: parsed.categoryName.trim(),
		description: parsed.description?.trim() || null,
		parentCategoryId: parentCategory.serviceCategoryId,
		displayOrder: coreMockState.categories.length + 1,
		status: "ACTIVE",
	};

	coreMockState = {
		...coreMockState,
		categories: [...coreMockState.categories, created],
		nextCategoryId: nextId + 1,
	};

	return created;
}

export async function createCoreServiceCatalog(
	rawInput: CreateServiceCatalogInput,
): Promise<ServiceCatalogItemDto> {
	const parsed = createServiceCatalogInputSchema.parse(rawInput);
	const category = coreMockState.categories.find(
		(cat) => cat.serviceCategoryId === parsed.serviceCategoryId,
	);
	if (!category) {
		throw new Error("ไม่พบหมวดบริการที่เลือก");
	}

	const normalizedName = parsed.serviceName.trim().toLowerCase();
	const duplicate = coreMockState.catalogs.find(
		(srv) =>
			srv.serviceCategoryId === category.serviceCategoryId &&
			srv.serviceName.trim().toLowerCase() === normalizedName,
	);
	if (duplicate) {
		throw new Error(
			`บริการ "${duplicate.serviceName}" มีอยู่แล้วในหมวด "${category.categoryName}"`,
		);
	}

	const nextId = coreMockState.nextCatalogId;
	const created: ServiceCatalogItemDto = {
		serviceCatalogId: nextId,
		serviceName: parsed.serviceName.trim(),
		serviceCategoryId: category.serviceCategoryId,
		categoryCode: category.categoryCode,
		description: null,
		defaultDurationMinutes: parsed.defaultDurationMinutes,
		preBufferMinutes: parsed.preBufferMinutes,
		postBufferMinutes: parsed.postBufferMinutes,
		requiresAppointment: true,
		requiresVeterinarian: parsed.requiresVeterinarian,
		isTaxable: false,
		status: "ACTIVE",
		displayOrder: coreMockState.catalogs.length + 1,
	};

	const nextPrices = [...coreMockState.prices];
	let nextPriceId = coreMockState.nextPriceId;
	if (parsed.initialUnitPrice !== undefined) {
		nextPrices.push({
			servicePriceId: nextPriceId,
			serviceCatalogId: created.serviceCatalogId,
			unitPrice: parsed.initialUnitPrice,
			effectiveFrom: `${getTodayBangkokIsoDate()}T00:00:00+07:00`,
			effectiveTo: null,
			status: "ACTIVE",
			priceReason: "ราคาตั้งต้นจากการเพิ่มบริการระหว่างจองนัด",
		});
		nextPriceId += 1;
	}

	coreMockState = {
		...coreMockState,
		catalogs: [...coreMockState.catalogs, created],
		prices: nextPrices,
		nextCatalogId: nextId + 1,
		nextPriceId,
	};

	return created;
}

export function resetCoreMockStore(): void {
	coreMockState = createInitialCoreMockState();
}
