import type { LucideIcon } from "lucide-react";
import {
	Activity,
	Bandage,
	ClipboardList,
	FlaskConical,
	FolderOpenDot,
	HeartPulse,
	ScanHeart,
	Scissors,
	ShieldCheck,
	Stethoscope,
	Syringe,
	ToothbrushSparkles,
} from "lucide-react";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type { StandardServiceCategoryCodeDto } from "#/shared/schemas/core/core-enums.schema";
import { standardServiceCategoryCodeSchema } from "#/shared/schemas/core/core-enums.schema";
import type {
	CreateServiceCatalogInput,
	UpdateServiceCatalogInput,
} from "#/shared/schemas/core/core-inputs.schema";
import type {
	ServiceCatalogItemDto,
	ServiceCategoryDto,
	ServicePriceDto,
} from "#/shared/schemas/core/core-responses.schema";
import type { ClinicServiceStatusFilter } from "../models/clinic-services.model";
import type { ClinicServiceCreateFormValues } from "../models/clinic-services-create-form.model";
import {
	buildActivePriceByCatalogMapFromIndex,
	buildPricesByCatalogMap,
	buildPricesByIdMap,
} from "./clinic-services-price.helper";

const THB_CURRENCY_FORMATTER = new Intl.NumberFormat("th-TH", {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2,
});

export interface CategoryListNode {
	readonly category: ServiceCategoryDto;
	readonly directServiceCount: number;
	readonly totalServiceCount: number;
	readonly children: readonly CategoryListNode[];
}

export interface ServiceSearchHit {
	readonly service: ServiceCatalogItemDto;
	readonly category: ServiceCategoryDto | null;
	readonly parentCategory: ServiceCategoryDto | null;
	readonly activePrice: ServicePriceDto | null;
	readonly totalDurationMinutes: number;
}

export interface ClinicServiceCategoryOption {
	readonly value: string;
	readonly label: string;
}

export interface ClinicServiceCatalogIndex {
	readonly categories: readonly ServiceCategoryDto[];
	readonly catalogs: readonly ServiceCatalogItemDto[];
	readonly prices: readonly ServicePriceDto[];
	readonly sortedCategories: readonly ServiceCategoryDto[];
	readonly categoriesById: ReadonlyMap<number, ServiceCategoryDto>;
	readonly roots: readonly ServiceCategoryDto[];
	readonly childrenByParentId: ReadonlyMap<
		number,
		readonly ServiceCategoryDto[]
	>;
	readonly sortedCatalogs: readonly ServiceCatalogItemDto[];
	readonly catalogsById: ReadonlyMap<number, ServiceCatalogItemDto>;
	readonly catalogsByCategoryId: ReadonlyMap<
		number,
		readonly ServiceCatalogItemDto[]
	>;
	readonly directServiceCountByCategoryId: ReadonlyMap<number, number>;
	readonly pricesById: ReadonlyMap<number, ServicePriceDto>;
	readonly pricesByCatalogId: ReadonlyMap<number, readonly ServicePriceDto[]>;
	readonly activePriceByCatalogId: ReadonlyMap<number, ServicePriceDto>;
	readonly categoryOptions: readonly ClinicServiceCategoryOption[];
}

export function areServicesEqualForEdit(
	a: ServiceCatalogItemDto | null,
	b: ServiceCatalogItemDto | null,
): boolean {
	if (a === b) return true;
	if (!a || !b) return false;
	return (
		a.serviceCatalogId === b.serviceCatalogId &&
		a.serviceName === b.serviceName &&
		a.serviceCategoryId === b.serviceCategoryId &&
		a.categoryCode === b.categoryCode &&
		a.description === b.description &&
		a.defaultDurationMinutes === b.defaultDurationMinutes &&
		a.preBufferMinutes === b.preBufferMinutes &&
		a.postBufferMinutes === b.postBufferMinutes &&
		a.requiresAppointment === b.requiresAppointment &&
		a.requiresVeterinarian === b.requiresVeterinarian &&
		a.isTaxable === b.isTaxable &&
		a.status === b.status
	);
}

export function formatThbCurrency(amount: number): string {
	return `${THB_CURRENCY_FORMATTER.format(amount)} บาท`;
}

export function formatDurationSummary(service: {
	readonly defaultDurationMinutes: number;
	readonly preBufferMinutes: number;
	readonly postBufferMinutes: number;
}): string {
	const totalBuffer = service.preBufferMinutes + service.postBufferMinutes;
	if (totalBuffer <= 0) {
		return `${service.defaultDurationMinutes} นาที`;
	}
	return `${service.defaultDurationMinutes} นาที (รวมเตรียม/เก็บ ${service.defaultDurationMinutes + totalBuffer} นาที)`;
}

export function sanitizeDecimalInput(rawValue: string): string {
	const stripped = rawValue.replace(/[^0-9.]/g, "");
	const dotIndex = stripped.indexOf(".");
	if (dotIndex === -1) return stripped;
	const integerPart = stripped.slice(0, dotIndex);
	const decimalPart = stripped
		.slice(dotIndex + 1)
		.replace(/\./g, "")
		.slice(0, 2);
	return `${integerPart}.${decimalPart}`;
}

export function sanitizeIntegerInput(rawValue: string): string {
	return rawValue.replace(/\D/g, "");
}

const STANDARD_SERVICE_CATEGORY_ICONS: Readonly<
	Record<StandardServiceCategoryCodeDto, LucideIcon>
> = {
	CONSULTATION: Stethoscope,
	VACCINATION: Syringe,
	HEALTH_CHECK: HeartPulse,
	WOUND_CARE: Bandage,
	MEDICAL_TREATMENT: Activity,
	SURGERY: Scissors,
	DENTAL: ToothbrushSparkles,
	LABORATORY: FlaskConical,
	DIAGNOSTIC_IMAGING: ScanHeart,
	PREVENTIVE_CARE: ShieldCheck,
	OTHER_SERVICES: ClipboardList,
};

export function resolveServiceCategoryIcon(
	categoryCode: string | null,
): LucideIcon {
	if (categoryCode === null) return FolderOpenDot;
	const parsed = standardServiceCategoryCodeSchema.safeParse(categoryCode);
	return parsed.success
		? STANDARD_SERVICE_CATEGORY_ICONS[parsed.data]
		: FolderOpenDot;
}

export function isStandardSystemCategory(
	category: ServiceCategoryDto,
): boolean {
	return !category.isCustom;
}

export function buildBangkokStartIsoFromDate(isoDate: string): string {
	return `${isoDate.trim()}T00:00:00+07:00`;
}

export function buildBangkokEndIsoFromDate(isoDate: string): string {
	return `${isoDate.trim()}T23:59:59+07:00`;
}

export function extractBangkokIsoDate(isoDateTime: string | null): string {
	if (!isoDateTime) return "";
	return isoDateTime.slice(0, 10);
}

export function matchesCatalogStatusFilter(
	status: ServiceCatalogItemDto["status"],
	filter: ClinicServiceStatusFilter,
): boolean {
	if (filter === "ALL") return true;
	if (filter === "ACTIVE") return status === "ACTIVE";
	return status !== "ACTIVE";
}

export function buildClinicServiceCatalogIndex(
	categories: readonly ServiceCategoryDto[],
	catalogs: readonly ServiceCatalogItemDto[],
	prices: readonly ServicePriceDto[],
): ClinicServiceCatalogIndex {
	const categoriesById = new Map<number, ServiceCategoryDto>();
	for (const cat of categories) {
		categoriesById.set(cat.serviceCategoryId, cat);
	}

	const sortedCategories = [...categories].sort((a, b) => {
		if (a.displayOrder !== b.displayOrder) {
			return a.displayOrder - b.displayOrder;
		}
		return a.serviceCategoryId - b.serviceCategoryId;
	});

	const roots: ServiceCategoryDto[] = [];
	const childrenByParentId = new Map<number, ServiceCategoryDto[]>();
	const categoryOptions: ClinicServiceCategoryOption[] = [];

	for (const cat of sortedCategories) {
		if (cat.parentCategoryId === null) {
			roots.push(cat);
			categoryOptions.push({
				value: String(cat.serviceCategoryId),
				label: cat.categoryName,
			});
		} else {
			const bucket = childrenByParentId.get(cat.parentCategoryId);
			if (bucket) {
				bucket.push(cat);
			} else {
				childrenByParentId.set(cat.parentCategoryId, [cat]);
			}
			const parent = categoriesById.get(cat.parentCategoryId);
			categoryOptions.push({
				value: String(cat.serviceCategoryId),
				label: parent
					? `${parent.categoryName} → ${cat.categoryName}`
					: cat.categoryName,
			});
		}
	}

	const sortedCatalogs = [...catalogs].sort(
		(a, b) => a.serviceCatalogId - b.serviceCatalogId,
	);
	const catalogsById = new Map<number, ServiceCatalogItemDto>();
	const catalogsByCategoryId = new Map<number, ServiceCatalogItemDto[]>();
	const directServiceCountByCategoryId = new Map<number, number>();

	for (const srv of sortedCatalogs) {
		catalogsById.set(srv.serviceCatalogId, srv);
		const catBucket = catalogsByCategoryId.get(srv.serviceCategoryId);
		if (catBucket) {
			catBucket.push(srv);
		} else {
			catalogsByCategoryId.set(srv.serviceCategoryId, [srv]);
		}
		directServiceCountByCategoryId.set(
			srv.serviceCategoryId,
			(directServiceCountByCategoryId.get(srv.serviceCategoryId) ?? 0) + 1,
		);
	}

	const pricesById = buildPricesByIdMap(prices);
	const pricesByCatalogId = buildPricesByCatalogMap(prices);
	const activePriceByCatalogId =
		buildActivePriceByCatalogMapFromIndex(pricesByCatalogId);

	return {
		categories,
		catalogs,
		prices,
		sortedCategories,
		categoriesById,
		roots,
		childrenByParentId,
		sortedCatalogs,
		catalogsById,
		catalogsByCategoryId,
		directServiceCountByCategoryId,
		pricesById,
		pricesByCatalogId,
		activePriceByCatalogId,
		categoryOptions,
	};
}

export function filterClinicServiceBrowserData(params: {
	index: ClinicServiceCatalogIndex;
	searchQuery: string;
	statusFilter: ClinicServiceStatusFilter;
}): {
	readonly rootNodes: readonly CategoryListNode[];
	readonly serviceHits: readonly ServiceSearchHit[];
	readonly isSearching: boolean;
} {
	const { index, searchQuery, statusFilter } = params;
	const trimmedQuery = searchQuery.trim().toLowerCase();
	const isSearching = trimmedQuery.length > 0;

	let directCountsByCatId: ReadonlyMap<number, number>;
	if (statusFilter === "ALL") {
		directCountsByCatId = index.directServiceCountByCategoryId;
	} else {
		const filteredCounts = new Map<number, number>();
		for (const srv of index.sortedCatalogs) {
			if (!matchesCatalogStatusFilter(srv.status, statusFilter)) continue;
			filteredCounts.set(
				srv.serviceCategoryId,
				(filteredCounts.get(srv.serviceCategoryId) ?? 0) + 1,
			);
		}
		directCountsByCatId = filteredCounts;
	}

	const categoryMatchesText = (cat: ServiceCategoryDto): boolean => {
		if (!trimmedQuery) return true;
		return (
			cat.categoryName.toLowerCase().includes(trimmedQuery) ||
			(cat.categoryCode?.toLowerCase().includes(trimmedQuery) ?? false) ||
			(cat.description?.toLowerCase().includes(trimmedQuery) ?? false)
		);
	};

	const rootNodes: CategoryListNode[] = [];
	for (const root of index.roots) {
		const childCats =
			index.childrenByParentId.get(root.serviceCategoryId) ?? [];
		const visibleChildren: CategoryListNode[] = [];
		const rootTextMatches = isSearching ? categoryMatchesText(root) : true;

		for (const child of childCats) {
			if (isSearching && !rootTextMatches && !categoryMatchesText(child)) {
				continue;
			}
			const count = directCountsByCatId.get(child.serviceCategoryId) ?? 0;
			visibleChildren.push({
				category: child,
				directServiceCount: count,
				totalServiceCount: count,
				children: [],
			});
		}

		const shouldIncludeRoot = isSearching
			? rootTextMatches || visibleChildren.length > 0
			: true;
		if (!shouldIncludeRoot) continue;

		const directCount = directCountsByCatId.get(root.serviceCategoryId) ?? 0;
		let childrenTotal = 0;
		for (const child of visibleChildren) {
			childrenTotal += child.totalServiceCount;
		}

		rootNodes.push({
			category: root,
			directServiceCount: directCount,
			totalServiceCount: directCount + childrenTotal,
			children: visibleChildren,
		});
	}

	const serviceHits: ServiceSearchHit[] = [];
	const shouldCollectServiceHits =
		isSearching || statusFilter === "INACTIVE_OR_DRAFT";
	if (shouldCollectServiceHits) {
		for (const srv of index.sortedCatalogs) {
			if (!matchesCatalogStatusFilter(srv.status, statusFilter)) continue;
			const category = index.categoriesById.get(srv.serviceCategoryId) ?? null;
			const parentCategory =
				category?.parentCategoryId !== null &&
				category?.parentCategoryId !== undefined
					? (index.categoriesById.get(category.parentCategoryId) ?? null)
					: null;

			const matchesService =
				!isSearching ||
				srv.serviceName.toLowerCase().includes(trimmedQuery) ||
				(srv.description?.toLowerCase().includes(trimmedQuery) ?? false) ||
				(category?.categoryName.toLowerCase().includes(trimmedQuery) ??
					false) ||
				(parentCategory?.categoryName.toLowerCase().includes(trimmedQuery) ??
					false);

			if (!matchesService) continue;

			serviceHits.push({
				service: srv,
				category,
				parentCategory,
				activePrice:
					index.activePriceByCatalogId.get(srv.serviceCatalogId) ?? null,
				totalDurationMinutes:
					srv.defaultDurationMinutes +
					srv.preBufferMinutes +
					srv.postBufferMinutes,
			});
		}
	}

	return {
		rootNodes,
		serviceHits,
		isSearching,
	};
}

export function buildClinicServiceBrowserData(params: {
	categories: readonly ServiceCategoryDto[];
	catalogs: readonly ServiceCatalogItemDto[];
	prices: readonly ServicePriceDto[];
	searchQuery: string;
	statusFilter: ClinicServiceStatusFilter;
}): {
	readonly rootNodes: readonly CategoryListNode[];
	readonly serviceHits: readonly ServiceSearchHit[];
	readonly isSearching: boolean;
} {
	const index = buildClinicServiceCatalogIndex(
		params.categories,
		params.catalogs,
		params.prices,
	);
	return filterClinicServiceBrowserData({
		index,
		searchQuery: params.searchQuery,
		statusFilter: params.statusFilter,
	});
}

export function mapCreateFormValuesToInput(
	values: ClinicServiceCreateFormValues,
	statusMode: "ACTIVE" | "DRAFT" = "ACTIVE",
): CreateServiceCatalogInput {
	const trimmedPrice = values.initialUnitPrice.trim();
	const hasPrice = trimmedPrice.length > 0;
	const parsedPrice = hasPrice ? Number(trimmedPrice) : 0;
	const effectiveDate =
		values.effectiveFromDate.trim().length > 0
			? values.effectiveFromDate
			: getTodayBangkokIsoDate();

	return {
		serviceName: values.serviceName.trim(),
		serviceCategoryId: Number(values.serviceCategoryId),
		description: values.description.trim() || null,
		defaultDurationMinutes: Number(values.defaultDurationMinutes),
		preBufferMinutes: Number(values.preBufferMinutes || "0"),
		postBufferMinutes: Number(values.postBufferMinutes || "0"),
		requiresAppointment: values.requiresAppointment,
		requiresVeterinarian: values.requiresVeterinarian,
		isTaxable: values.isTaxable,
		status: statusMode,
		initialPrice:
			statusMode === "ACTIVE" || hasPrice
				? {
						unitPrice: Number(parsedPrice.toFixed(2)),
						effectiveFrom: buildBangkokStartIsoFromDate(effectiveDate),
						effectiveTo: values.hasEffectiveEnd
							? buildBangkokEndIsoFromDate(values.effectiveToDate)
							: null,
						status: statusMode,
						priceReason: values.initialPriceReason.trim() || null,
					}
				: {
						unitPrice: 0,
						effectiveFrom: buildBangkokStartIsoFromDate(effectiveDate),
						effectiveTo: null,
						status: "DRAFT",
						priceReason: "ราคาฉบับร่างเริ่มต้น",
					},
	};
}

export function buildActivateServiceCatalogPayload(
	service: ServiceCatalogItemDto,
): UpdateServiceCatalogInput {
	return {
		serviceCatalogId: service.serviceCatalogId,
		serviceName: service.serviceName,
		serviceCategoryId: service.serviceCategoryId,
		description: service.description,
		defaultDurationMinutes: service.defaultDurationMinutes,
		preBufferMinutes: service.preBufferMinutes,
		postBufferMinutes: service.postBufferMinutes,
		requiresAppointment: service.requiresAppointment,
		requiresVeterinarian: service.requiresVeterinarian,
		isTaxable: service.isTaxable,
		status: "ACTIVE",
	};
}
