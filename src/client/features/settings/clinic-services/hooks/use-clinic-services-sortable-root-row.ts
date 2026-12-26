import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useCallback, useMemo } from "react";
import { useClinicServicesCategorySortRootItemContext } from "../contexts/clinic-services-category-sort-item.context";
import { resolveServiceCategoryIcon } from "../helpers/clinic-services.helper";

export function useClinicServicesSortableRootRow() {
	const {
		node,
		canReorderRoot,
		canReorderChildren,
		isExpanded,
		isTemporarilyCollapsedForDrag,
		onOpenCategory,
		onCategoryOpenChange,
	} = useClinicServicesCategorySortRootItemContext();

	const {
		attributes,
		listeners,
		setNodeRef,
		transform,
		transition,
		isDragging,
	} = useSortable({
		id: node.category.serviceCategoryId,
		disabled: !canReorderRoot,
		data: {
			kind: "root",
			parentCategoryId: null,
		},
	});

	const style = {
		transform: transform
			? CSS.Translate.toString({ ...transform, x: 0 })
			: undefined,
		transition: isDragging ? undefined : transition,
	};

	const RootCategoryIcon = useMemo(
		() => resolveServiceCategoryIcon(node.category.categoryCode),
		[node.category.categoryCode],
	);

	const hasChildren = node.children.length > 0;
	const effectiveExpanded = hasChildren && isExpanded;

	const handleOpen = useCallback(() => {
		onOpenCategory(node.category.serviceCategoryId);
	}, [node.category.serviceCategoryId, onOpenCategory]);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			onCategoryOpenChange(node.category.serviceCategoryId, nextOpen);
		},
		[node.category.serviceCategoryId, onCategoryOpenChange],
	);

	return {
		node,
		RootCategoryIcon,
		hasChildren,
		canReorderRoot,
		canReorderChildren,
		effectiveExpanded,
		isTemporarilyCollapsedForDrag,
		isDragging,
		attributes,
		listeners,
		setNodeRef,
		style,
		handleOpen,
		handleOpenChange,
	};
}
