import { closestCenter, DndContext, DragOverlay } from "@dnd-kit/core";
import {
	SortableContext,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
	ClinicServicesCategorySortChildItemProvider,
	ClinicServicesCategorySortChildOverlayProvider,
} from "#/client/features/settings/clinic-services/contexts/clinic-services-category-sort-item.context";
import {
	CATEGORY_SORT_DROP_ANIMATION,
	CATEGORY_SORT_MODIFIERS,
} from "#/client/features/settings/clinic-services/hooks/use-clinic-services-category-reorder";
import { useClinicServicesSubcategorySortList } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-subcategory-sort-list";
import { ClinicServicesChildDragOverlay } from "./clinic-services-child-drag-overlay";
import { ClinicServicesSortableChildRow } from "./clinic-services-sortable-child-row";

export function ClinicServicesSubcategorySortList() {
	const {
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
	} = useClinicServicesSubcategorySortList();

	const rows = childItemValues.map((itemValue) => (
		<ClinicServicesCategorySortChildItemProvider
			key={itemValue.node.category.serviceCategoryId}
			value={itemValue}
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
				{activeDragOverlayValue ? (
					<ClinicServicesCategorySortChildOverlayProvider
						value={activeDragOverlayValue}
					>
						<ClinicServicesChildDragOverlay />
					</ClinicServicesCategorySortChildOverlayProvider>
				) : null}
			</DragOverlay>
		</DndContext>
	);
}
