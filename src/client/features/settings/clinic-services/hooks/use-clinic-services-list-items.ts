import { useCallback, useId, useMemo } from "react";
import { useClinicServicesBrowserContext } from "../contexts/clinic-services-browser.context";
import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";
import { useClinicServicesCategoryReorder } from "./use-clinic-services-category-reorder";

export function useClinicServicesListItems() {
	const {
		categories,
		catalogs,
		browserData,
		hasExpandableCategories,
		areAllVisibleExpanded,
		isCategoryExpanded,
		setCategoryExpanded,
		toggleExpandAllVisible,
		searchQuery,
		statusFilter,
		setSearchQuery,
		setStatusFilter,
		openCategorySheet,
		openServiceDirect,
	} = useClinicServicesBrowserContext();
	const { openCreateSheet } = useClinicServicesCreateFormContext();
	const dndContextId = useId();

	const hasActiveFilters =
		searchQuery.trim().length > 0 || statusFilter !== "ALL";

	const {
		orderedRootNodes,
		orderedRootIds,
		activeDragRootNode,
		sensors,
		rootAccessibility,
		activeDragRootId,
		handleRootDragStart,
		handleRootDragCancel,
		handleRootDragEnd,
		handleReorderChildren,
	} = useClinicServicesCategoryReorder({
		rootNodes: browserData.rootNodes,
	});

	const canReorderRoots = !hasActiveFilters && orderedRootNodes.length > 1;
	const canReorderSubcategories = !hasActiveFilters;

	const totalActiveCategoriesCount = useMemo(
		() => categories.filter((cat) => cat.status === "ACTIVE").length,
		[categories],
	);

	const totalCatalogsCount = catalogs.length;

	const handleOpenCategory = useCallback(
		(categoryId: number) => {
			openCategorySheet(categoryId);
		},
		[openCategorySheet],
	);

	const handleCategoryOpenChange = useCallback(
		(categoryId: number, nextOpen: boolean) => {
			setCategoryExpanded(categoryId, nextOpen);
		},
		[setCategoryExpanded],
	);

	const handleToggleExpandAll = useCallback(() => {
		toggleExpandAllVisible();
	}, [toggleExpandAllVisible]);

	const handleOpenService = useCallback(
		(serviceCatalogId: number) => {
			openServiceDirect(serviceCatalogId, "details");
		},
		[openServiceDirect],
	);

	const handleOpenCreateService = useCallback(() => {
		openCreateSheet();
	}, [openCreateSheet]);

	const handleResetFilters = useCallback(() => {
		setSearchQuery("");
		setStatusFilter("ALL");
	}, [setSearchQuery, setStatusFilter]);

	return {
		rootNodes: orderedRootNodes,
		serviceHits: browserData.serviceHits,
		isSearching: browserData.isSearching,
		hasActiveFilters,
		hasExpandableCategories,
		areAllVisibleExpanded,
		isCategoryExpanded,
		orderedRootIds,
		canReorderRoots,
		canReorderSubcategories,
		activeDragRootId,
		activeDragRootNode,
		sensors,
		dndContextId,
		rootAccessibility,
		totalActiveCategoriesCount,
		totalCatalogsCount,
		handleOpenCategory,
		handleCategoryOpenChange,
		handleToggleExpandAll,
		handleRootDragStart,
		handleRootDragCancel,
		handleRootDragEnd,
		handleReorderChildren,
		handleOpenService,
		handleOpenCreateService,
		handleResetFilters,
	};
}
