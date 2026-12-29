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
import { buildActivePriceByCatalogMap } from "./clinic-services-price.helper";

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

export function matchesCategoryActiveFilter(
	isActive: boolean,
	filter: ClinicServiceStatusFilter,
): boolean {
	if (filter === "ALL") return true;
	if (filter === "ACTIVE") return isActive;
	return !isActive;
}

export function matchesCatalogStatusFilter(
	status: ServiceCatalogItemDto["status"],
	filter: ClinicServiceStatusFilter,
): boolean {
	if (filter === "ALL") return true;
	if (filter === "ACTIVE") return status === "ACTIVE";
	return status !== "ACTIVE";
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
	const { categories, catalogs, prices, searchQuery, statusFilter } = params;
	const trimmedQuery = searchQuery.trim().toLowerCase();
	const isSearching = trimmedQuery.length > 0;

	const categoriesById = new Map(
		categories.map((cat) => [cat.serviceCategoryId, cat]),
	);
	const activePriceByCatalogId = buildActivePriceByCatalogMap(catalogs, prices);

	const directCountsByCatId = new Map<number, number>();
	for (const srv of catalogs) {
		if (!matchesCatalogStatusFilter(srv.status, statusFilter)) continue;
		directCountsByCatId.set(
			srv.serviceCategoryId,
			(directCountsByCatId.get(srv.serviceCategoryId) ?? 0) + 1,
		);
	}

	const sortedCategories = [...categories].sort((a, b) => {
		if (a.displayOrder !== b.displayOrder) {
			return a.displayOrder - b.displayOrder;
		}
		return a.serviceCategoryId - b.serviceCategoryId;
	});

	const childrenByParentId = new Map<number, ServiceCategoryDto[]>();
	const roots: ServiceCategoryDto[] = [];

	for (const cat of sortedCategories) {
		if (cat.parentCategoryId === null) {
			roots.push(cat);
		} else {
			const bucket = childrenByParentId.get(cat.parentCategoryId) ?? [];
			bucket.push(cat);
			childrenByParentId.set(cat.parentCategoryId, bucket);
		}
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
	for (const root of roots) {
		const childCats = childrenByParentId.get(root.serviceCategoryId) ?? [];
		const visibleChildren: CategoryListNode[] = [];

		for (const child of childCats) {
			const count = directCountsByCatId.get(child.serviceCategoryId) ?? 0;
			const childStatusMatches =
				statusFilter === "INACTIVE_OR_DRAFT"
					? matchesCategoryActiveFilter(child.isActive, statusFilter) ||
						count > 0
					: matchesCategoryActiveFilter(child.isActive, statusFilter);
			if (!childStatusMatches) continue;
			if (
				isSearching &&
				!categoryMatchesText(child) &&
				!categoryMatchesText(root)
			) {
				continue;
			}
			visibleChildren.push({
				category: child,
				directServiceCount: count,
				totalServiceCount: count,
				children: [],
			});
		}

		const directCount = directCountsByCatId.get(root.serviceCategoryId) ?? 0;
		const rootStatusMatches =
			statusFilter === "INACTIVE_OR_DRAFT"
				? matchesCategoryActiveFilter(root.isActive, statusFilter) ||
					directCount > 0
				: matchesCategoryActiveFilter(root.isActive, statusFilter);
		const rootTextMatches = categoryMatchesText(root);
		const shouldIncludeRoot = isSearching
			? (rootStatusMatches && rootTextMatches) || visibleChildren.length > 0
			: rootStatusMatches || visibleChildren.length > 0;

		if (!shouldIncludeRoot) continue;

		const childrenTotal = visibleChildren.reduce(
			(sum, child) => sum + child.totalServiceCount,
			0,
		);

		rootNodes.push({
			category: root,
			directServiceCount: directCount,
			totalServiceCount: directCount + childrenTotal,
			children: visibleChildren,
		});
	}

	const sortedCatalogs = [...catalogs].sort(
		(a, b) => a.serviceCatalogId - b.serviceCatalogId,
	);

	const serviceHits: ServiceSearchHit[] = [];
	const shouldCollectServiceHits =
		isSearching || statusFilter === "INACTIVE_OR_DRAFT";
	if (shouldCollectServiceHits) {
		for (const srv of sortedCatalogs) {
			if (!matchesCatalogStatusFilter(srv.status, statusFilter)) continue;
			const category = categoriesById.get(srv.serviceCategoryId) ?? null;
			const parentCategory =
				category?.parentCategoryId !== null &&
				category?.parentCategoryId !== undefined
					? (categoriesById.get(category.parentCategoryId) ?? null)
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
				activePrice: activePriceByCatalogId.get(srv.serviceCatalogId) ?? null,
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
