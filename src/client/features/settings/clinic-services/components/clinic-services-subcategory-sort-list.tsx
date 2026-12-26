import { closestCenter, DndContext, DragOverlay } from "@dnd-kit/core";
import {
	SortableContext,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
	ClinicServicesCategorySortChildItemProvider,
	ClinicServicesCategorySortChildOverlayProvider,
} from "../contexts/clinic-services-category-sort-item.context";
import {
	CATEGORY_SORT_DROP_ANIMATION,
	CATEGORY_SORT_MODIFIERS,
} from "../hooks/use-clinic-services-category-reorder";
import { useClinicServicesSubcategorySortList } from "../hooks/use-clinic-services-subcategory-sort-list";
import { ClinicServicesChildDragOverlay } from "./clinic-services-child-drag-overlay";
import { ClinicServicesSortableChildRow } from "./clinic-services-sortable-child-row";

export function ClinicServicesSubcategorySortList() {
	const {
		children,
		parentCategoryId,
		childIds,
		canReorderSiblingChildren,
		activeDragChildNode,
		sensors,
		dndContextId,
		childAccessibility,
		onOpenCategory,
		handleChildDragStart,
		handleChildDragCancel,
		handleChildDragEnd,
	} = useClinicServicesSubcategorySortList();

	const rows = children.map((child) => (
		<ClinicServicesCategorySortChildItemProvider
			key={child.category.serviceCategoryId}
			value={{
				node: child,
				parentCategoryId,
				canReorderChild: canReorderSiblingChildren,
				onOpenCategory,
			}}
		>
			<ClinicServicesSortableChildRow />
		</ClinicServicesCategorySortChildItemProvider>
	));

	if (!canReorderSiblingChildren) {
		return (
			<div className="flex flex-col gap-2 pt-2 pr-1 pb-1 pl-6 md:pl-8">
				{rows}
			</div>
		);
	}

	return (
		<DndContext
			id={dndContextId}
			sensors={sensors}
			collisionDetection={closestCenter}
			modifiers={CATEGORY_SORT_MODIFIERS}
			accessibility={childAccessibility}
			onDragStart={handleChildDragStart}
			onDragCancel={handleChildDragCancel}
			onDragEnd={handleChildDragEnd}
		>
			<SortableContext items={childIds} strategy={verticalListSortingStrategy}>
				<div className="flex flex-col gap-2 pt-2 pr-1 pb-1 pl-6 md:pl-8">
					{rows}
				</div>
			</SortableContext>
			<DragOverlay
				dropAnimation={CATEGORY_SORT_DROP_ANIMATION}
				modifiers={CATEGORY_SORT_MODIFIERS}
			>
				{activeDragChildNode ? (
					<ClinicServicesCategorySortChildOverlayProvider
						value={{ node: activeDragChildNode }}
					>
						<ClinicServicesChildDragOverlay />
					</ClinicServicesCategorySortChildOverlayProvider>
				) : null}
			</DragOverlay>
		</DndContext>
	);
}
