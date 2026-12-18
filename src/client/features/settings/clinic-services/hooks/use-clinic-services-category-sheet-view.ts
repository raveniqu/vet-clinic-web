import { useCallback, useMemo } from "react";
import type {
	ServiceCatalogItemDto,
	ServiceCategoryDto,
	ServicePriceDto,
} from "#/shared/schemas/core/core-responses.schema";
import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";
import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";
import { isStandardSystemCategory } from "../helpers/clinic-services.helper";
import { resolveEffectiveActivePrice } from "../helpers/clinic-services-price.helper";

export interface CategoryServiceRow {
	readonly service: ServiceCatalogItemDto;
	readonly activePrice: ServicePriceDto | null;
	readonly totalDurationMinutes: number;
}

export interface CategoryChildSummary {
	readonly category: ServiceCategoryDto;
	readonly serviceCount: number;
}

export function useClinicServicesCategorySheetView() {
	const {
		currentView,
		categories,
		catalogs,
		prices,
		drillIntoService,
		openCategorySheet,
		openEditCategorySheet,
		openCreateCategorySheet,
	} = useClinicServicesBrowserContext();
	const { openCreateSheet } = useClinicServicesCreateFormContext();

	const categoryId =
		currentView?.kind === "category-services" ? currentView.categoryId : null;

	const category = useMemo(
		() =>
			categoryId !== null
				? (categories.find((cat) => cat.serviceCategoryId === categoryId) ??
					null)
				: null,
		[categories, categoryId],
	);

	const parentCategory = useMemo(() => {
		if (!category || category.parentCategoryId === null) return null;
		return (
			categories.find(
				(cat) => cat.serviceCategoryId === category.parentCategoryId,
			) ?? null
		);
	}, [categories, category]);

	const isStandardRoot = category ? isStandardSystemCategory(category) : false;

	const subcategories = useMemo<readonly CategoryChildSummary[]>(() => {
		if (!category) return [];
		return categories
			.filter((cat) => cat.parentCategoryId === category.serviceCategoryId)
			.sort((a, b) => {
				if (a.displayOrder !== b.displayOrder) {
					return a.displayOrder - b.displayOrder;
				}
				return a.serviceCategoryId - b.serviceCategoryId;
			})
			.map((child) => ({
				category: child,
				serviceCount: catalogs.filter(
					(srv) => srv.serviceCategoryId === child.serviceCategoryId,
				).length,
			}));
	}, [categories, catalogs, category]);

	const services = useMemo<readonly CategoryServiceRow[]>(() => {
		if (!category) return [];
		return catalogs
			.filter((srv) => srv.serviceCategoryId === category.serviceCategoryId)
			.sort((a, b) => {
				if (a.displayOrder !== b.displayOrder) {
					return a.displayOrder - b.displayOrder;
				}
				return a.serviceCatalogId - b.serviceCatalogId;
			})
			.map((srv) => ({
				service: srv,
				activePrice: resolveEffectiveActivePrice(srv.serviceCatalogId, prices),
				totalDurationMinutes:
					srv.defaultDurationMinutes +
					srv.preBufferMinutes +
					srv.postBufferMinutes,
			}));
	}, [catalogs, category, prices]);

	const handleSelectService = useCallback(
		(serviceCatalogId: number) => {
			drillIntoService(serviceCatalogId, "details");
		},
		[drillIntoService],
	);

	const handleOpenSubcategory = useCallback(
		(subcategoryId: number) => {
			openCategorySheet(subcategoryId);
		},
		[openCategorySheet],
	);

	const handleEditCategory = useCallback(() => {
		if (!category) return;
		openEditCategorySheet(category.serviceCategoryId);
	}, [category, openEditCategorySheet]);

	const handleAddSubcategory = useCallback(() => {
		if (!category) return;
		const rootParentId =
			category.parentCategoryId ?? category.serviceCategoryId;
		openCreateCategorySheet(rootParentId);
	}, [category, openCreateCategorySheet]);

	const handleAddServiceInCategory = useCallback(() => {
		if (!category) return;
		openCreateSheet(category.serviceCategoryId);
	}, [category, openCreateSheet]);

	return {
		category,
		parentCategory,
		isStandardRoot,
		subcategories,
		services,
		handleSelectService,
		handleOpenSubcategory,
		handleEditCategory,
		handleAddSubcategory,
		handleAddServiceInCategory,
	};
}
