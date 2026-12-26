import type {
	Announcements,
	DragEndEvent,
	DragStartEvent,
	DropAnimation,
	Modifier,
	ScreenReaderInstructions,
} from "@dnd-kit/core";
import {
	defaultDropAnimationSideEffects,
	KeyboardSensor,
	MouseSensor,
	TouchSensor,
	useSensor,
	useSensors,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useCallback, useMemo, useState } from "react";
import { useReorderServiceCategoriesMutation } from "#/client/caches/core/mutates/reorder-service-categories.mutate";
import type { CategoryListNode } from "../helpers/clinic-services.helper";

export const CATEGORY_SORT_MOUSE_OPTIONS = {
	activationConstraint: { distance: 6 },
} as const;

export const CATEGORY_SORT_TOUCH_OPTIONS = {
	activationConstraint: { delay: 200, tolerance: 5 },
} as const;

export const CATEGORY_SORT_KEYBOARD_OPTIONS = {
	coordinateGetter: sortableKeyboardCoordinates,
} as const;

const restrictToVerticalAxisModifier: Modifier = ({ transform }) => ({
	...transform,
	x: 0,
});

export const CATEGORY_SORT_MODIFIERS: Modifier[] = [
	restrictToVerticalAxisModifier,
];

export const CATEGORY_SORT_DROP_ANIMATION: DropAnimation = {
	duration: 220,
	easing: "cubic-bezier(0.22, 1, 0.36, 1)",
	sideEffects: defaultDropAnimationSideEffects({
		styles: {
			active: {
				opacity: "0",
			},
		},
	}),
};

export function applyPendingNodeOrder(
	nodes: readonly CategoryListNode[],
	pendingOrder: readonly number[] | null,
): readonly CategoryListNode[] {
	if (!pendingOrder || pendingOrder.length === 0 || nodes.length < 2) {
		return nodes;
	}

	const nodeById = new Map(
		nodes.map((node) => [node.category.serviceCategoryId, node]),
	);
	const ordered: CategoryListNode[] = [];
	const usedIds = new Set<number>();

	for (const id of pendingOrder) {
		const matched = nodeById.get(id);
		if (!matched || usedIds.has(id)) continue;
		ordered.push(matched);
		usedIds.add(id);
	}

	for (const node of nodes) {
		const id = node.category.serviceCategoryId;
		if (!usedIds.has(id)) {
			ordered.push(node);
		}
	}

	return ordered;
}

export function useCategorySortSensors() {
	return useSensors(
		useSensor(MouseSensor, CATEGORY_SORT_MOUSE_OPTIONS),
		useSensor(TouchSensor, CATEGORY_SORT_TOUCH_OPTIONS),
		useSensor(KeyboardSensor, CATEGORY_SORT_KEYBOARD_OPTIONS),
	);
}

export function createCategorySortAccessibility(
	orderedIds: readonly number[],
	labelById: ReadonlyMap<number, string>,
): {
	readonly screenReaderInstructions: ScreenReaderInstructions;
	readonly announcements: Announcements;
} {
	const getLabel = (id: string | number) =>
		labelById.get(Number(id)) ?? "หมวดหมู่";
	const getPosition = (id: string | number) => {
		const idx = orderedIds.indexOf(Number(id));
		return idx === -1 ? "" : `${idx + 1}`;
	};

	return {
		screenReaderInstructions: {
			draggable:
				"กด Space หรือ Enter เพื่อเริ่มจัดลำดับหมวดหมู่ ใช้ปุ่มลูกศรขึ้นหรือลงเพื่อเปลี่ยนตำแหน่ง กด Space หรือ Enter เพื่อวาง หรือกด Escape เพื่อยกเลิก",
		},
		announcements: {
			onDragStart: ({ active }) =>
				`เริ่มจัดลำดับหมวดหมู่ ${getLabel(active.id)} ตำแหน่งที่ ${getPosition(active.id)} จาก ${orderedIds.length}`,
			onDragOver: ({ active, over }) => {
				if (!over) {
					return `กำลังลากหมวดหมู่ ${getLabel(active.id)}`;
				}
				return `หมวดหมู่ ${getLabel(active.id)} อยู่เหนือตำแหน่งที่ ${getPosition(over.id)} จาก ${orderedIds.length}`;
			},
			onDragEnd: ({ active, over }) => {
				if (!over) {
					return `ปล่อยหมวดหมู่ ${getLabel(active.id)} โดยไม่เปลี่ยนลำดับ`;
				}
				return `วางหมวดหมู่ ${getLabel(active.id)} ที่ตำแหน่งที่ ${getPosition(over.id)} จาก ${orderedIds.length}`;
			},
			onDragCancel: ({ active }) =>
				`ยกเลิกการจัดลำดับหมวดหมู่ ${getLabel(active.id)}`,
		},
	};
}

interface UseClinicServicesCategoryReorderParams {
	readonly rootNodes: readonly CategoryListNode[];
}

export function useClinicServicesCategoryReorder({
	rootNodes,
}: UseClinicServicesCategoryReorderParams) {
	const reorderMutation = useReorderServiceCategoriesMutation();
	const sensors = useCategorySortSensors();
	const [activeDragRootId, setActiveDragRootId] = useState<number | null>(null);
	const [pendingRootOrder, setPendingRootOrder] = useState<
		readonly number[] | null
	>(null);

	const orderedRootNodes = useMemo(
		() => applyPendingNodeOrder(rootNodes, pendingRootOrder),
		[rootNodes, pendingRootOrder],
	);

	const orderedRootIds = useMemo(
		() => orderedRootNodes.map((node) => node.category.serviceCategoryId),
		[orderedRootNodes],
	);

	const rootLabelById = useMemo(
		() =>
			new Map(
				orderedRootNodes.map((node) => [
					node.category.serviceCategoryId,
					node.category.categoryName,
				]),
			),
		[orderedRootNodes],
	);

	const activeDragRootNode = useMemo(
		() =>
			activeDragRootId !== null
				? (orderedRootNodes.find(
						(node) => node.category.serviceCategoryId === activeDragRootId,
					) ?? null)
				: null,
		[activeDragRootId, orderedRootNodes],
	);

	const rootAccessibility = useMemo(
		() => createCategorySortAccessibility(orderedRootIds, rootLabelById),
		[orderedRootIds, rootLabelById],
	);

	const handleRootDragStart = useCallback((event: DragStartEvent) => {
		if (event.active.data.current?.kind !== "root") return;
		setActiveDragRootId(Number(event.active.id));
	}, []);

	const handleRootDragCancel = useCallback(() => {
		setActiveDragRootId(null);
	}, []);

	const handleRootDragEnd = useCallback(
		(event: DragEndEvent) => {
			setActiveDragRootId(null);
			const { active, over } = event;
			if (!over || active.id === over.id) return;
			if (
				active.data.current?.kind !== "root" ||
				over.data.current?.kind !== "root"
			) {
				return;
			}

			const oldIndex = orderedRootIds.indexOf(Number(active.id));
			const newIndex = orderedRootIds.indexOf(Number(over.id));
			if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;

			const nextOrder = arrayMove([...orderedRootIds], oldIndex, newIndex);
			setPendingRootOrder(nextOrder);
			reorderMutation.mutate(
				{
					parentCategoryId: null,
					orderedCategoryIds: nextOrder,
				},
				{
					onSettled: () => {
						setPendingRootOrder((current) =>
							current === nextOrder ? null : current,
						);
					},
				},
			);
		},
		[orderedRootIds, reorderMutation],
	);

	const handleReorderChildren = useCallback(
		(
			parentCategoryId: number,
			orderedCategoryIds: number[],
			onSettled?: () => void,
		) => {
			if (orderedCategoryIds.length < 2) {
				onSettled?.();
				return;
			}
			reorderMutation.mutate(
				{
					parentCategoryId,
					orderedCategoryIds,
				},
				{
					onSettled,
				},
			);
		},
		[reorderMutation],
	);

	return {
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
	};
}
