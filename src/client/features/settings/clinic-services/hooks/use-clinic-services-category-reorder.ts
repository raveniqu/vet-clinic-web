import type {
	Announcements,
	DragEndEvent,
	DragStartEvent,
	ScreenReaderInstructions,
} from "@dnd-kit/core";
import {
	KeyboardSensor,
	MouseSensor,
	TouchSensor,
	useSensor,
	useSensors,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useCallback, useMemo, useState } from "react";
import { useReorderServiceCategoriesMutation } from "#/client/caches/core/mutates/reorder-service-categories.mutate";

export const CATEGORY_SORT_MOUSE_OPTIONS = {
	activationConstraint: { distance: 6 },
} as const;

export const CATEGORY_SORT_TOUCH_OPTIONS = {
	activationConstraint: { delay: 200, tolerance: 5 },
} as const;

export const CATEGORY_SORT_KEYBOARD_OPTIONS = {
	coordinateGetter: sortableKeyboardCoordinates,
} as const;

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
	readonly orderedRootIds: readonly number[];
	readonly rootLabelById: ReadonlyMap<number, string>;
}

export function useClinicServicesCategoryReorder({
	orderedRootIds,
	rootLabelById,
}: UseClinicServicesCategoryReorderParams) {
	const reorderMutation = useReorderServiceCategoriesMutation();
	const sensors = useCategorySortSensors();
	const [activeDragRootId, setActiveDragRootId] = useState<number | null>(null);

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
			reorderMutation.mutate({
				parentCategoryId: null,
				orderedCategoryIds: nextOrder,
			});
		},
		[orderedRootIds, reorderMutation],
	);

	const handleReorderChildren = useCallback(
		(parentCategoryId: number, orderedCategoryIds: number[]) => {
			if (orderedCategoryIds.length < 2) return;
			reorderMutation.mutate({
				parentCategoryId,
				orderedCategoryIds,
			});
		},
		[reorderMutation],
	);

	return {
		sensors,
		rootAccessibility,
		activeDragRootId,
		handleRootDragStart,
		handleRootDragCancel,
		handleRootDragEnd,
		handleReorderChildren,
	};
}
