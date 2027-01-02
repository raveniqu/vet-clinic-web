import { useCallback, useId, useMemo } from "react";
import { useClinicServicesFilterContext } from "../contexts/clinic-services-filter.context";
import { useClinicServicesSheetContext } from "../contexts/clinic-services-sheet.context";
import { useClinicServicesCategoryReorder } from "./use-clinic-services-category-reorder";

export function useClinicServicesCategoryTree() {
	const {
		browserData,
		hasExpandableCategories,
		areAllVisibleExpanded,
		isCategoryExpanded,
		setCategoryExpanded,
		toggleExpandAllVisible,
		searchQuery,
		statusFilter,
	} = useClinicServicesFilterContext();
	const { openCategorySheet } = useClinicServicesSheetContext();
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

	const rootItemValues = useMemo(
		() =>
			orderedRootNodes.map((node) => {
				const isTemporarilyCollapsedForDrag =
					activeDragRootId === node.category.serviceCategoryId;
				const isExpanded =
					!isTemporarilyCollapsedForDrag &&
					isCategoryExpanded(node.category.serviceCategoryId);

				return {
					node,
					canReorderRoot: canReorderRoots,
					canReorderChildren: canReorderSubcategories,
					isExpanded,
					isTemporarilyCollapsedForDrag,
					onOpenCategory: handleOpenCategory,
					onCategoryOpenChange: handleCategoryOpenChange,
					onReorderChildren: handleReorderChildren,
				};
			}),
		[
			orderedRootNodes,
			activeDragRootId,
			isCategoryExpanded,
			canReorderRoots,
			canReorderSubcategories,
			handleOpenCategory,
			handleCategoryOpenChange,
			handleReorderChildren,
		],
	);

	const activeDragOverlayValue = useMemo(
		() => (activeDragRootNode ? { node: activeDragRootNode } : null),
		[activeDragRootNode],
	);

	return {
		rootItemValues,
		rootCount: orderedRootNodes.length,
		isSearching: browserData.isSearching,
		hasExpandableCategories,
		areAllVisibleExpanded,
		orderedRootIds,
		canReorderRoots,
		canReorderSubcategories,
		activeDragOverlayValue,
		sensors,
		dndContextId,
		rootAccessibility,
		handleToggleExpandAll,
		handleRootDragStart,
		handleRootDragCancel,
		handleRootDragEnd,
	};
}
