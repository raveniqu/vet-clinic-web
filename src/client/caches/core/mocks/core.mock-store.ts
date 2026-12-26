import {
	getNowBangkokIsoDateTime,
	getTodayBangkokIsoDate,
} from "#/shared/helpers/bangkok-date.helper";
import {
	SERVICE_DISPLAY_ORDER_MAX,
	SERVICE_DISPLAY_ORDER_STEP,
	standardServiceCategoryCodeSchema,
} from "#/shared/schemas/core/core-enums.schema";
import type {
	CreateClinicClosureInput,
	CreateServiceCatalogInput,
	CreateServiceCategoryInput,
	CreateServicePriceInput,
	ReorderServiceCategoriesInput,
	UpdateClinicBusinessHourInput,
	UpdateClinicClosureInput,
	UpdateClinicClosureStatusInput,
	UpdateClinicProfileInput,
	UpdateServiceCatalogInput,
	UpdateServiceCategoryInput,
	UpdateServicePriceInput,
	UpdateServicePriceStatusInput,
} from "#/shared/schemas/core/core-inputs.schema";
import {
	createClinicClosureInputSchema,
	createServiceCatalogInputSchema,
	createServiceCategoryInputSchema,
	createServicePriceInputSchema,
	reorderServiceCategoriesInputSchema,
	updateClinicBusinessHourInputSchema,
	updateClinicClosureInputSchema,
	updateClinicClosureStatusInputSchema,
	updateClinicProfileInputSchema,
	updateServiceCatalogInputSchema,
	updateServiceCategoryInputSchema,
	updateServicePriceInputSchema,
	updateServicePriceStatusInputSchema,
} from "#/shared/schemas/core/core-inputs.schema";
import type {
	ClinicBusinessHourDto,
	ClinicClosureDto,
	ClinicProfileDto,
	ClinicScheduleConfigDto,
	ServiceCatalogItemDto,
	ServiceCategoryDto,
	ServicePriceDto,
} from "#/shared/schemas/core/core-responses.schema";
import {
	clinicBusinessHourSchema,
	clinicClosureSchema,
	clinicProfileSchema,
	serviceCatalogItemSchema,
	serviceCategorySchema,
	servicePriceSchema,
} from "#/shared/schemas/core/core-responses.schema";
import {
	buildSeedCoreClinicClosures,
	SEED_CORE_CLINIC_BUSINESS_HOURS,
	SEED_CORE_CLINIC_PROFILE,
	SEED_CORE_SERVICE_CATALOGS,
	SEED_CORE_SERVICE_CATEGORIES,
	SEED_CORE_SERVICE_PRICES,
} from "./core.mock-seed";

const MOCK_CLINIC_PROFILE_SAVE_DELAY_MS = 350;
const MOCK_SERVICE_SAVE_DELAY_MS = 250;

function getNextSpacedDisplayOrder(
	items: readonly { displayOrder: number }[],
): number {
	const maxOrder = items.reduce(
		(max, item) => Math.max(max, item.displayOrder),
		0,
	);
	return maxOrder + SERVICE_DISPLAY_ORDER_STEP;
}

function isCategoryDescendant(
	candidateParentId: number,
	targetCategoryId: number,
	categories: readonly ServiceCategoryDto[],
): boolean {
	const byId = new Map(categories.map((cat) => [cat.serviceCategoryId, cat]));
	const visited = new Set<number>();
	let currentId: number | null = candidateParentId;

	while (currentId !== null) {
		if (currentId === targetCategoryId) return true;
		if (visited.has(currentId)) return true;
		visited.add(currentId);
		currentId = byId.get(currentId)?.parentCategoryId ?? null;
	}

	return false;
}

function doDateRangesOverlap(
	startA: number,
	endA: number | null,
	startB: number,
	endB: number | null,
): boolean {
	const effectiveEndA = endA ?? Number.POSITIVE_INFINITY;
	const effectiveEndB = endB ?? Number.POSITIVE_INFINITY;
	return startA < effectiveEndB && startB < effectiveEndA;
}

function applyActivePriceScheduleRules(params: {
	prices: readonly ServicePriceDto[];
	serviceCatalogId: number;
	newEffectiveFrom: string;
	newEffectiveTo: string | null;
	autoCloseActiveOverlap: boolean;
	excludePriceId?: number;
}): ServicePriceDto[] {
	const {
		prices,
		serviceCatalogId,
		newEffectiveFrom,
		newEffectiveTo,
		autoCloseActiveOverlap,
		excludePriceId,
	} = params;

	const newStartMs = Date.parse(newEffectiveFrom);
	const newEndMs = newEffectiveTo ? Date.parse(newEffectiveTo) : null;
	const nowMs = Date.now();

	return prices.map((price) => {
		if (
			price.serviceCatalogId !== serviceCatalogId ||
			price.servicePriceId === excludePriceId ||
			price.status !== "ACTIVE"
		) {
			return price;
		}

		const existingStartMs = Date.parse(price.effectiveFrom);
		const existingEndMs = price.effectiveTo
			? Date.parse(price.effectiveTo)
			: null;

		if (
			!doDateRangesOverlap(newStartMs, newEndMs, existingStartMs, existingEndMs)
		) {
			return price;
		}

		if (autoCloseActiveOverlap && existingStartMs < newStartMs) {
			return servicePriceSchema.parse({
				...price,
				effectiveTo: newEffectiveFrom,
				status: newStartMs <= nowMs ? "EXPIRED" : "ACTIVE",
			});
		}

		throw new Error(
			"ช่วงวันที่มีผลของราคาที่ใช้งานอยู่ซ้อนทับกับรายการราคาที่มีอยู่แล้ว กรุณาปรับวันเริ่มต้นหรือจัดการช่วงราคาเดิมก่อน",
		);
	});
}

function normalizeNullableString(value: string | null): string | null {
	if (value === null) return null;
	const trimmed = value.trim();
	return trimmed.length > 0 ? trimmed : null;
}

interface CoreMockState {
	clinicProfile: ClinicProfileDto;
	businessHours: ClinicBusinessHourDto[];
	closures: ClinicClosureDto[];
	categories: ServiceCategoryDto[];
	catalogs: ServiceCatalogItemDto[];
	prices: ServicePriceDto[];
	nextClosureId: number;
	nextCategoryId: number;
	nextCatalogId: number;
	nextPriceId: number;
}

function createInitialCoreMockState(): CoreMockState {
	const initialClosures = [...buildSeedCoreClinicClosures()];
	return {
		clinicProfile: { ...SEED_CORE_CLINIC_PROFILE },
		businessHours: SEED_CORE_CLINIC_BUSINESS_HOURS.map((item) => ({ ...item })),
		closures: initialClosures.map((item) => ({
			...item,
			recurrenceRule: item.recurrenceRule ? { ...item.recurrenceRule } : null,
		})),
		categories: [...SEED_CORE_SERVICE_CATEGORIES],
		catalogs: [...SEED_CORE_SERVICE_CATALOGS],
		prices: [...SEED_CORE_SERVICE_PRICES],
		nextClosureId: initialClosures.length + 10,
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
		businessHours: coreMockState.businessHours.map((item) => ({ ...item })),
		closures: coreMockState.closures.map((item) => ({
			...item,
			recurrenceRule: item.recurrenceRule ? { ...item.recurrenceRule } : null,
		})),
	};
}

function resolveClosureInitialStatus(params: {
	startAt: string;
	endAt: string;
	isRecurring: boolean;
}): ClinicClosureDto["status"] {
	const nowMs = Date.now();
	const startMs = Date.parse(params.startAt);
	const endMs = Date.parse(params.endAt);
	if (startMs <= nowMs && nowMs < endMs) {
		return "ACTIVE";
	}
	if (!params.isRecurring && endMs <= nowMs) {
		return "COMPLETED";
	}
	return "SCHEDULED";
}

export async function updateCoreClinicBusinessHour(
	rawInput: UpdateClinicBusinessHourInput,
): Promise<ClinicBusinessHourDto> {
	const parsed = updateClinicBusinessHourInputSchema.parse(rawInput);

	await new Promise((resolve) => {
		setTimeout(resolve, MOCK_SERVICE_SAVE_DELAY_MS);
	});

	const existing = coreMockState.businessHours.find(
		(item) => item.businessHourId === parsed.businessHourId,
	);
	if (!existing) {
		throw new Error("ไม่พบข้อมูลเวลาทำการของวันที่เลือก");
	}

	const nextOpenTime =
		parsed.isOpen || parsed.closeTime > parsed.openTime
			? parsed.openTime
			: existing.openTime;
	const nextCloseTime =
		parsed.isOpen || parsed.closeTime > parsed.openTime
			? parsed.closeTime
			: existing.closeTime;

	const updated = clinicBusinessHourSchema.parse({
		...existing,
		dayOfWeek: parsed.dayOfWeek,
		openTime: nextOpenTime,
		closeTime: nextCloseTime,
		isOpen: parsed.isOpen,
	});

	coreMockState = {
		...coreMockState,
		businessHours: coreMockState.businessHours.map((item) =>
			item.businessHourId === updated.businessHourId ? updated : item,
		),
	};

	return { ...updated };
}

export async function createCoreClinicClosure(
	rawInput: CreateClinicClosureInput,
): Promise<ClinicClosureDto> {
	const parsed = createClinicClosureInputSchema.parse(rawInput);

	await new Promise((resolve) => {
		setTimeout(resolve, MOCK_SERVICE_SAVE_DELAY_MS);
	});

	const created = clinicClosureSchema.parse({
		closureId: coreMockState.nextClosureId,
		closureType: parsed.closureType,
		closureName: parsed.closureName.trim(),
		closureReason: normalizeNullableString(parsed.closureReason),
		startAt: parsed.startAt,
		endAt: parsed.endAt,
		isRecurring: parsed.isRecurring,
		recurrenceRule: parsed.isRecurring ? parsed.recurrenceRule : null,
		status: resolveClosureInitialStatus({
			startAt: parsed.startAt,
			endAt: parsed.endAt,
			isRecurring: parsed.isRecurring,
		}),
	});

	coreMockState = {
		...coreMockState,
		closures: [created, ...coreMockState.closures],
		nextClosureId: coreMockState.nextClosureId + 1,
	};

	return {
		...created,
		recurrenceRule: created.recurrenceRule
			? { ...created.recurrenceRule }
			: null,
	};
}

export async function updateCoreClinicClosure(
	rawInput: UpdateClinicClosureInput,
): Promise<ClinicClosureDto> {
	const parsed = updateClinicClosureInputSchema.parse(rawInput);

	await new Promise((resolve) => {
		setTimeout(resolve, MOCK_SERVICE_SAVE_DELAY_MS);
	});

	const existing = coreMockState.closures.find(
		(item) => item.closureId === parsed.closureId,
	);
	if (!existing) {
		throw new Error("ไม่พบรายการวันหยุดที่ต้องการแก้ไข");
	}
	if (existing.status === "CANCELLED") {
		throw new Error("ไม่สามารถแก้ไขวันหยุดที่ถูกยกเลิกไปแล้ว");
	}

	const updated = clinicClosureSchema.parse({
		...existing,
		closureType: parsed.closureType,
		closureName: parsed.closureName.trim(),
		closureReason: normalizeNullableString(parsed.closureReason),
		startAt: parsed.startAt,
		endAt: parsed.endAt,
		isRecurring: parsed.isRecurring,
		recurrenceRule: parsed.isRecurring ? parsed.recurrenceRule : null,
		status: resolveClosureInitialStatus({
			startAt: parsed.startAt,
			endAt: parsed.endAt,
			isRecurring: parsed.isRecurring,
		}),
	});

	coreMockState = {
		...coreMockState,
		closures: coreMockState.closures.map((item) =>
			item.closureId === updated.closureId ? updated : item,
		),
	};

	return {
		...updated,
		recurrenceRule: updated.recurrenceRule
			? { ...updated.recurrenceRule }
			: null,
	};
}

export async function updateCoreClinicClosureStatus(
	rawInput: UpdateClinicClosureStatusInput,
): Promise<ClinicClosureDto> {
	const parsed = updateClinicClosureStatusInputSchema.parse(rawInput);

	await new Promise((resolve) => {
		setTimeout(resolve, MOCK_SERVICE_SAVE_DELAY_MS);
	});

	const existing = coreMockState.closures.find(
		(item) => item.closureId === parsed.closureId,
	);
	if (!existing) {
		throw new Error("ไม่พบรายการวันหยุดที่ต้องการปรับสถานะ");
	}

	const updated = clinicClosureSchema.parse({
		...existing,
		status: parsed.status,
	});

	coreMockState = {
		...coreMockState,
		closures: coreMockState.closures.map((item) =>
			item.closureId === updated.closureId ? updated : item,
		),
	};

	return {
		...updated,
		recurrenceRule: updated.recurrenceRule
			? { ...updated.recurrenceRule }
			: null,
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
	await new Promise((resolve) => {
		setTimeout(resolve, MOCK_SERVICE_SAVE_DELAY_MS);
	});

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
	const created = serviceCategorySchema.parse({
		serviceCategoryId: nextId,
		categoryCode: `CAT-CUS-${String(nextId).padStart(4, "0")}`,
		categoryName: parsed.categoryName.trim(),
		description: parsed.description?.trim() || null,
		parentCategoryId: parentCategory.serviceCategoryId,
		displayOrder:
			parsed.displayOrder ??
			getNextSpacedDisplayOrder(coreMockState.categories),
		status: parsed.status ?? "ACTIVE",
	});

	coreMockState = {
		...coreMockState,
		categories: [...coreMockState.categories, created],
		nextCategoryId: nextId + 1,
	};

	return created;
}

export async function updateCoreServiceCategory(
	rawInput: UpdateServiceCategoryInput,
): Promise<ServiceCategoryDto> {
	const parsed = updateServiceCategoryInputSchema.parse(rawInput);
	await new Promise((resolve) => {
		setTimeout(resolve, MOCK_SERVICE_SAVE_DELAY_MS);
	});

	const existing = coreMockState.categories.find(
		(cat) => cat.serviceCategoryId === parsed.serviceCategoryId,
	);
	if (!existing) {
		throw new Error("ไม่พบหมวดหมู่บริการที่ต้องการแก้ไข");
	}

	const isStandardRoot = standardServiceCategoryCodeSchema.safeParse(
		existing.categoryCode,
	).success;
	if (isStandardRoot && parsed.parentCategoryId !== null) {
		throw new Error("หมวดหมู่มาตรฐานหลักไม่สามารถย้ายไปอยู่ใต้หมวดอื่นได้");
	}

	if (parsed.parentCategoryId !== null) {
		const parent = coreMockState.categories.find(
			(cat) => cat.serviceCategoryId === parsed.parentCategoryId,
		);
		if (!parent) {
			throw new Error("ไม่พบหมวดหมู่หลักที่เลือก");
		}
		if (
			isCategoryDescendant(
				parsed.parentCategoryId,
				parsed.serviceCategoryId,
				coreMockState.categories,
			)
		) {
			throw new Error(
				"ไม่สามารถกำหนดหมวดหมู่หลักให้ซ้ำหรือวนกลับมายังหมวดย่อยของตนเองได้",
			);
		}
	}

	const normalizedName = parsed.categoryName.trim().toLowerCase();
	const duplicate = coreMockState.categories.find(
		(cat) =>
			cat.serviceCategoryId !== parsed.serviceCategoryId &&
			cat.categoryName.trim().toLowerCase() === normalizedName,
	);
	if (duplicate) {
		throw new Error(`หมวดบริการ "${duplicate.categoryName}" มีอยู่ในระบบแล้ว`);
	}

	const updated = serviceCategorySchema.parse({
		...existing,
		categoryName: parsed.categoryName.trim(),
		description: normalizeNullableString(parsed.description),
		parentCategoryId: isStandardRoot ? null : parsed.parentCategoryId,
		displayOrder: parsed.displayOrder,
		status: parsed.status,
	});

	coreMockState = {
		...coreMockState,
		categories: coreMockState.categories.map((cat) =>
			cat.serviceCategoryId === updated.serviceCategoryId ? updated : cat,
		),
	};

	return updated;
}

export async function reorderCoreServiceCategories(
	rawInput: ReorderServiceCategoriesInput,
): Promise<ServiceCategoryDto[]> {
	const parsed = reorderServiceCategoriesInputSchema.parse(rawInput);
	await new Promise((resolve) => {
		setTimeout(resolve, MOCK_SERVICE_SAVE_DELAY_MS);
	});

	const categoryById = new Map(
		coreMockState.categories.map((cat) => [cat.serviceCategoryId, cat]),
	);

	for (const id of parsed.orderedCategoryIds) {
		const target = categoryById.get(id);
		if (!target) {
			throw new Error("ไม่พบหมวดหมู่บริการบางรายการที่ต้องการจัดลำดับ");
		}
		if (target.parentCategoryId !== parsed.parentCategoryId) {
			throw new Error("ไม่สามารถย้ายหมวดหมู่ข้ามระดับหรือข้ามหมวดหมู่หลักผ่านการจัดลำดับได้");
		}
	}

	const orderedSet = new Set(parsed.orderedCategoryIds);
	const remainingSiblings = coreMockState.categories
		.filter(
			(cat) =>
				cat.parentCategoryId === parsed.parentCategoryId &&
				!orderedSet.has(cat.serviceCategoryId),
		)
		.sort((a, b) => {
			if (a.displayOrder !== b.displayOrder) {
				return a.displayOrder - b.displayOrder;
			}
			return a.serviceCategoryId - b.serviceCategoryId;
		});

	const nextDisplayOrderById = new Map<number, number>();
	const combinedSiblingIds = [
		...parsed.orderedCategoryIds,
		...remainingSiblings.map((cat) => cat.serviceCategoryId),
	];
	for (let index = 0; index < combinedSiblingIds.length; index += 1) {
		nextDisplayOrderById.set(
			combinedSiblingIds[index],
			Math.min(
				(index + 1) * SERVICE_DISPLAY_ORDER_STEP,
				SERVICE_DISPLAY_ORDER_MAX,
			),
		);
	}

	const updatedCategories = coreMockState.categories.map((cat) => {
		const nextOrder = nextDisplayOrderById.get(cat.serviceCategoryId);
		if (nextOrder === undefined) return cat;
		return serviceCategorySchema.parse({
			...cat,
			displayOrder: nextOrder,
		});
	});

	coreMockState = {
		...coreMockState,
		categories: updatedCategories,
	};

	return updatedCategories.filter((cat) =>
		orderedSet.has(cat.serviceCategoryId),
	);
}

export async function createCoreServiceCatalog(
	rawInput: CreateServiceCatalogInput,
): Promise<ServiceCatalogItemDto> {
	const parsed = createServiceCatalogInputSchema.parse(rawInput);
	await new Promise((resolve) => {
		setTimeout(resolve, MOCK_SERVICE_SAVE_DELAY_MS);
	});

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
	const created = serviceCatalogItemSchema.parse({
		serviceCatalogId: nextId,
		serviceName: parsed.serviceName.trim(),
		serviceCategoryId: category.serviceCategoryId,
		categoryCode: category.categoryCode,
		description: normalizeNullableString(parsed.description ?? null),
		defaultDurationMinutes: parsed.defaultDurationMinutes,
		preBufferMinutes: parsed.preBufferMinutes,
		postBufferMinutes: parsed.postBufferMinutes,
		requiresAppointment: parsed.requiresAppointment,
		requiresVeterinarian: parsed.requiresVeterinarian,
		isTaxable: parsed.isTaxable,
		status: parsed.status,
		displayOrder:
			parsed.displayOrder ?? getNextSpacedDisplayOrder(coreMockState.catalogs),
	});

	const nextPrices = [...coreMockState.prices];
	let nextPriceId = coreMockState.nextPriceId;
	if (parsed.initialUnitPrice !== undefined) {
		nextPrices.push(
			servicePriceSchema.parse({
				servicePriceId: nextPriceId,
				serviceCatalogId: created.serviceCatalogId,
				unitPrice: Number(parsed.initialUnitPrice.toFixed(2)),
				effectiveFrom:
					parsed.initialPriceEffectiveFrom ??
					`${getTodayBangkokIsoDate()}T00:00:00+07:00`,
				effectiveTo: parsed.initialPriceEffectiveTo ?? null,
				status: parsed.initialPriceStatus ?? "ACTIVE",
				priceReason:
					normalizeNullableString(parsed.initialPriceReason ?? null) ??
					"ราคาตั้งต้นจากการเพิ่มบริการ",
			}),
		);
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

export async function updateCoreServiceCatalog(
	rawInput: UpdateServiceCatalogInput,
): Promise<ServiceCatalogItemDto> {
	const parsed = updateServiceCatalogInputSchema.parse(rawInput);
	await new Promise((resolve) => {
		setTimeout(resolve, MOCK_SERVICE_SAVE_DELAY_MS);
	});

	const existing = coreMockState.catalogs.find(
		(srv) => srv.serviceCatalogId === parsed.serviceCatalogId,
	);
	if (!existing) {
		throw new Error("ไม่พบรายการบริการที่ต้องการแก้ไข");
	}

	const targetCategory = coreMockState.categories.find(
		(cat) => cat.serviceCategoryId === parsed.serviceCategoryId,
	);
	if (!targetCategory) {
		throw new Error("ไม่พบหมวดบริการที่เลือก");
	}

	const normalizedName = parsed.serviceName.trim().toLowerCase();
	const duplicate = coreMockState.catalogs.find(
		(srv) =>
			srv.serviceCatalogId !== parsed.serviceCatalogId &&
			srv.serviceCategoryId === targetCategory.serviceCategoryId &&
			srv.serviceName.trim().toLowerCase() === normalizedName,
	);
	if (duplicate) {
		throw new Error(
			`บริการ "${duplicate.serviceName}" มีอยู่แล้วในหมวด "${targetCategory.categoryName}"`,
		);
	}

	const updated = serviceCatalogItemSchema.parse({
		...existing,
		serviceName: parsed.serviceName.trim(),
		serviceCategoryId: targetCategory.serviceCategoryId,
		categoryCode: targetCategory.categoryCode,
		description: normalizeNullableString(parsed.description),
		defaultDurationMinutes: parsed.defaultDurationMinutes,
		preBufferMinutes: parsed.preBufferMinutes,
		postBufferMinutes: parsed.postBufferMinutes,
		requiresAppointment: parsed.requiresAppointment,
		requiresVeterinarian: parsed.requiresVeterinarian,
		isTaxable: parsed.isTaxable,
		status: parsed.status,
		displayOrder: parsed.displayOrder,
	});

	coreMockState = {
		...coreMockState,
		catalogs: coreMockState.catalogs.map((srv) =>
			srv.serviceCatalogId === updated.serviceCatalogId ? updated : srv,
		),
	};

	return updated;
}

export async function createCoreServicePrice(
	rawInput: CreateServicePriceInput,
): Promise<ServicePriceDto> {
	const parsed = createServicePriceInputSchema.parse(rawInput);
	await new Promise((resolve) => {
		setTimeout(resolve, MOCK_SERVICE_SAVE_DELAY_MS);
	});

	const catalog = coreMockState.catalogs.find(
		(srv) => srv.serviceCatalogId === parsed.serviceCatalogId,
	);
	if (!catalog) {
		throw new Error("ไม่พบรายการบริการที่ต้องการตั้งราคา");
	}

	const nextPrices =
		parsed.status === "ACTIVE"
			? applyActivePriceScheduleRules({
					prices: coreMockState.prices,
					serviceCatalogId: parsed.serviceCatalogId,
					newEffectiveFrom: parsed.effectiveFrom,
					newEffectiveTo: parsed.effectiveTo,
					autoCloseActiveOverlap: parsed.autoCloseActiveOverlap,
				})
			: [...coreMockState.prices];

	const nextId = coreMockState.nextPriceId;
	const created = servicePriceSchema.parse({
		servicePriceId: nextId,
		serviceCatalogId: parsed.serviceCatalogId,
		unitPrice: Number(parsed.unitPrice.toFixed(2)),
		effectiveFrom: parsed.effectiveFrom,
		effectiveTo: parsed.effectiveTo,
		status: parsed.status,
		priceReason: normalizeNullableString(parsed.priceReason),
	});

	coreMockState = {
		...coreMockState,
		prices: [...nextPrices, created],
		nextPriceId: nextId + 1,
	};

	return created;
}

export async function updateCoreServicePrice(
	rawInput: UpdateServicePriceInput,
): Promise<ServicePriceDto> {
	const parsed = updateServicePriceInputSchema.parse(rawInput);
	await new Promise((resolve) => {
		setTimeout(resolve, MOCK_SERVICE_SAVE_DELAY_MS);
	});

	const existing = coreMockState.prices.find(
		(price) => price.servicePriceId === parsed.servicePriceId,
	);
	if (!existing) {
		throw new Error("ไม่พบรายการราคาที่ต้องการแก้ไข");
	}
	if (existing.status !== "DRAFT") {
		throw new Error("สามารถแก้ไขได้เฉพาะรายการราคาฉบับร่างเท่านั้น");
	}

	const workingPrices =
		parsed.status === "ACTIVE"
			? applyActivePriceScheduleRules({
					prices: coreMockState.prices,
					serviceCatalogId: existing.serviceCatalogId,
					newEffectiveFrom: parsed.effectiveFrom,
					newEffectiveTo: parsed.effectiveTo,
					autoCloseActiveOverlap: parsed.autoCloseActiveOverlap,
					excludePriceId: existing.servicePriceId,
				})
			: [...coreMockState.prices];

	const updated = servicePriceSchema.parse({
		...existing,
		unitPrice: Number(parsed.unitPrice.toFixed(2)),
		effectiveFrom: parsed.effectiveFrom,
		effectiveTo: parsed.effectiveTo,
		status: parsed.status,
		priceReason: normalizeNullableString(parsed.priceReason),
	});

	coreMockState = {
		...coreMockState,
		prices: workingPrices.map((price) =>
			price.servicePriceId === updated.servicePriceId ? updated : price,
		),
	};

	return updated;
}

export async function updateCoreServicePriceStatus(
	rawInput: UpdateServicePriceStatusInput,
): Promise<ServicePriceDto> {
	const parsed = updateServicePriceStatusInputSchema.parse(rawInput);
	await new Promise((resolve) => {
		setTimeout(resolve, MOCK_SERVICE_SAVE_DELAY_MS);
	});

	const existing = coreMockState.prices.find(
		(price) => price.servicePriceId === parsed.servicePriceId,
	);
	if (!existing) {
		throw new Error("ไม่พบรายการราคาที่ต้องการปรับสถานะ");
	}

	let workingPrices = [...coreMockState.prices];
	if (parsed.status === "ACTIVE") {
		workingPrices = applyActivePriceScheduleRules({
			prices: workingPrices,
			serviceCatalogId: existing.serviceCatalogId,
			newEffectiveFrom: existing.effectiveFrom,
			newEffectiveTo: existing.effectiveTo,
			autoCloseActiveOverlap: parsed.autoCloseActiveOverlap,
			excludePriceId: existing.servicePriceId,
		});
	}

	const nextEffectiveTo =
		parsed.status === "EXPIRED" && existing.effectiveTo === null
			? getNowBangkokIsoDateTime()
			: existing.effectiveTo;

	const updated = servicePriceSchema.parse({
		...existing,
		effectiveTo: nextEffectiveTo,
		status: parsed.status,
	});

	coreMockState = {
		...coreMockState,
		prices: workingPrices.map((price) =>
			price.servicePriceId === updated.servicePriceId ? updated : price,
		),
	};

	return updated;
}

export function resetCoreMockStore(): void {
	coreMockState = createInitialCoreMockState();
}
