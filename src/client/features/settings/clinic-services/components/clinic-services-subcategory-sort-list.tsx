import { closestCenter, DndContext } from "@dnd-kit/core";
import {
	SortableContext,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { ClinicServicesCategorySortChildItemProvider } from "../contexts/clinic-services-category-sort-item.context";
import { useClinicServicesSubcategorySortList } from "../hooks/use-clinic-services-subcategory-sort-list";
import { ClinicServicesSortableChildRow } from "./clinic-services-sortable-child-row";

export function ClinicServicesSubcategorySortList() {
	const {
		children,
		parentCategoryId,
		childIds,
		canReorderSiblingChildren,
		sensors,
		childAccessibility,
		onOpenCategory,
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
			sensors={sensors}
			collisionDetection={closestCenter}
			accessibility={childAccessibility}
			onDragEnd={handleChildDragEnd}
		>
			<SortableContext items={childIds} strategy={verticalListSortingStrategy}>
				<div className="flex flex-col gap-2 pt-2 pr-1 pb-1 pl-6 md:pl-8">
					{rows}
				</div>
			</SortableContext>
		</DndContext>
	);
}
