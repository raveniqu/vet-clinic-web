import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useCallback } from "react";
import { useClinicServicesCategorySortChildItemContext } from "../contexts/clinic-services-category-sort-item.context";

export function useClinicServicesSortableChildRow() {
	const { node, parentCategoryId, canReorderChild, onOpenCategory } =
		useClinicServicesCategorySortChildItemContext();

	const {
		attributes,
		listeners,
		setNodeRef,
		transform,
		transition,
		isDragging,
	} = useSortable({
		id: node.category.serviceCategoryId,
		disabled: !canReorderChild,
		data: {
			kind: "child",
			parentCategoryId,
		},
	});

	const style = {
		transform: transform
			? CSS.Translate.toString({ ...transform, x: 0 })
			: undefined,
		transition: isDragging ? undefined : transition,
	};

	const handleOpen = useCallback(() => {
		onOpenCategory(node.category.serviceCategoryId);
	}, [node.category.serviceCategoryId, onOpenCategory]);

	return {
		node,
		canReorderChild,
		isDragging,
		attributes,
		listeners,
		setNodeRef,
		style,
		handleOpen,
	};
}
