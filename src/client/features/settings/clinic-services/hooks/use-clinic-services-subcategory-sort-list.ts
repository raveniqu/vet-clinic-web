import type { DragEndEvent, DragStartEvent } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { useCallback, useId, useMemo, useState } from "react";
import { useClinicServicesCategorySortRootItemContext } from "../contexts/clinic-services-category-sort-item.context";
import {
	applyPendingNodeOrder,
	createCategorySortAccessibility,
	useCategorySortSensors,
} from "./use-clinic-services-category-reorder";

export function useClinicServicesSubcategorySortList() {
	const { node, canReorderChildren, onOpenCategory, onReorderChildren } =
		useClinicServicesCategorySortRootItemContext();

	const sensors = useCategorySortSensors();
	const dndContextId = useId();
	const [activeDragChildId, setActiveDragChildId] = useState<number | null>(
		null,
	);
	const [pendingChildOrder, setPendingChildOrder] = useState<
		readonly number[] | null
	>(null);

	const parentCategoryId = node.category.serviceCategoryId;
	const orderedChildren = useMemo(
		() => applyPendingNodeOrder(node.children, pendingChildOrder),
		[node.children, pendingChildOrder],
	);
	const canReorderSiblingChildren =
		canReorderChildren && orderedChildren.length > 1;

	const childIds = useMemo(
		() => orderedChildren.map((child) => child.category.serviceCategoryId),
		[orderedChildren],
	);

	const childLabelById = useMemo(
		() =>
			new Map(
				orderedChildren.map((child) => [
					child.category.serviceCategoryId,
					child.category.categoryName,
				]),
			),
		[orderedChildren],
	);

	const activeDragChildNode = useMemo(
		() =>
			activeDragChildId !== null
				? (orderedChildren.find(
						(child) => child.category.serviceCategoryId === activeDragChildId,
					) ?? null)
				: null,
		[activeDragChildId, orderedChildren],
	);

	const childAccessibility = useMemo(
		() => createCategorySortAccessibility(childIds, childLabelById),
		[childIds, childLabelById],
	);

	const handleChildDragStart = useCallback((event: DragStartEvent) => {
		if (event.active.data.current?.kind !== "child") return;
		setActiveDragChildId(Number(event.active.id));
	}, []);

	const handleChildDragCancel = useCallback(() => {
		setActiveDragChildId(null);
	}, []);

	const handleChildDragEnd = useCallback(
		(event: DragEndEvent) => {
			setActiveDragChildId(null);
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

			const nextOrder = arrayMove([...childIds], oldIndex, newIndex);
			setPendingChildOrder(nextOrder);
			onReorderChildren(parentCategoryId, nextOrder, () => {
				setPendingChildOrder((current) =>
					current === nextOrder ? null : current,
				);
			});
		},
		[childIds, onReorderChildren, parentCategoryId],
	);

	const childItemValues = useMemo(
		() =>
			orderedChildren.map((child) => ({
				node: child,
				parentCategoryId,
				canReorderChild: canReorderSiblingChildren,
				onOpenCategory,
			})),
		[
			orderedChildren,
			parentCategoryId,
			canReorderSiblingChildren,
			onOpenCategory,
		],
	);

	const activeDragOverlayValue = useMemo(
		() => (activeDragChildNode ? { node: activeDragChildNode } : null),
		[activeDragChildNode],
	);

	return {
		childItemValues,
		childIds,
		canReorderSiblingChildren,
		activeDragOverlayValue,
		sensors,
		dndContextId,
		childAccessibility,
		handleChildDragStart,
		handleChildDragCancel,
		handleChildDragEnd,
	};
}
