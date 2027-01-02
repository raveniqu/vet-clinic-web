import { useCallback, useMemo } from "react";
import type {
	ServiceCatalogItemDto,
	ServiceCategoryDto,
	ServicePriceDto,
} from "#/shared/schemas/core/core-responses.schema";
import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";
import { useClinicServicesDataContext } from "../contexts/clinic-services-data.context";
import { useClinicServicesSheetContext } from "../contexts/clinic-services-sheet.context";
import { isStandardSystemCategory } from "../helpers/clinic-services.helper";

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
		categoriesById,
		childrenByParentId,
		catalogsByCategoryId,
		directServiceCountByCategoryId,
		activePriceByCatalogId,
	} = useClinicServicesDataContext();
	const { currentView, drillIntoService, drillIntoCategory } =
		useClinicServicesSheetContext();
	const { openCreateDialog } = useClinicServicesCreateFormContext();

	const categoryId =
		currentView?.kind === "category-services" ? currentView.categoryId : null;

	const category =
		categoryId !== null ? (categoriesById.get(categoryId) ?? null) : null;

	const parentCategory =
		category && category.parentCategoryId !== null
			? (categoriesById.get(category.parentCategoryId) ?? null)
			: null;

	const isStandardRoot = category ? isStandardSystemCategory(category) : false;

	const subcategories = useMemo<readonly CategoryChildSummary[]>(() => {
		if (!category) return [];
		const children = childrenByParentId.get(category.serviceCategoryId) ?? [];
		return children.map((child) => ({
			category: child,
			serviceCount:
				directServiceCountByCategoryId.get(child.serviceCategoryId) ?? 0,
		}));
	}, [category, childrenByParentId, directServiceCountByCategoryId]);

	const services = useMemo<readonly CategoryServiceRow[]>(() => {
		if (!category) return [];
		const catServices =
			catalogsByCategoryId.get(category.serviceCategoryId) ?? [];
		return catServices.map((srv) => ({
			service: srv,
			activePrice: activePriceByCatalogId.get(srv.serviceCatalogId) ?? null,
			totalDurationMinutes:
				srv.defaultDurationMinutes +
				srv.preBufferMinutes +
				srv.postBufferMinutes,
		}));
	}, [activePriceByCatalogId, catalogsByCategoryId, category]);

	const handleSelectService = useCallback(
		(serviceCatalogId: number) => {
			drillIntoService(serviceCatalogId, "details");
		},
		[drillIntoService],
	);

	const handleOpenSubcategory = useCallback(
		(subcategoryId: number) => {
			drillIntoCategory(subcategoryId);
		},
		[drillIntoCategory],
	);

	const handleAddServiceInCategory = useCallback(() => {
		if (!category) return;
		openCreateDialog(category.serviceCategoryId);
	}, [category, openCreateDialog]);

	return {
		category,
		parentCategory,
		isStandardRoot,
		subcategories,
		services,
		handleSelectService,
		handleOpenSubcategory,
		handleAddServiceInCategory,
	};
}
