import type { DragEndEvent } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { useCallback, useMemo } from "react";
import { useClinicServicesCategorySortRootItemContext } from "../contexts/clinic-services-category-sort-item.context";
import {
	createCategorySortAccessibility,
	useCategorySortSensors,
} from "./use-clinic-services-category-reorder";

export function useClinicServicesSubcategorySortList() {
	const { node, canReorderChildren, onOpenCategory, onReorderChildren } =
		useClinicServicesCategorySortRootItemContext();

	const sensors = useCategorySortSensors();
	const parentCategoryId = node.category.serviceCategoryId;
	const canReorderSiblingChildren =
		canReorderChildren && node.children.length > 1;

	const childIds = useMemo(
		() => node.children.map((child) => child.category.serviceCategoryId),
		[node.children],
	);

	const childLabelById = useMemo(
		() =>
			new Map(
				node.children.map((child) => [
					child.category.serviceCategoryId,
					child.category.categoryName,
				]),
			),
		[node.children],
	);

	const childAccessibility = useMemo(
		() => createCategorySortAccessibility(childIds, childLabelById),
		[childIds, childLabelById],
	);

	const handleChildDragEnd = useCallback(
		(event: DragEndEvent) => {
			const { active, over } = event;
			if (!over || active.id === over.id) return;
			if (
				active.data.current?.kind !== "child" ||
				over.data.current?.kind !== "child" ||
				active.data.current?.parentCategoryId !== parentCategoryId ||
				over.data.current?.parentCategoryId !== parentCategoryId
			) {
				return;
			}

			const oldIndex = childIds.indexOf(Number(active.id));
			const newIndex = childIds.indexOf(Number(over.id));
			if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;

			onReorderChildren(
				parentCategoryId,
				arrayMove([...childIds], oldIndex, newIndex),
			);
		},
		[childIds, onReorderChildren, parentCategoryId],
	);

	return {
		children: node.children,
		parentCategoryId,
		childIds,
		canReorderSiblingChildren,
		sensors,
		childAccessibility,
		onOpenCategory,
		handleChildDragEnd,
	};
}
