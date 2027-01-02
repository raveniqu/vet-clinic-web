import {
	closestCenter,
	DndContext,
	DragOverlay,
	MeasuringStrategy,
} from "@dnd-kit/core";
import {
	SortableContext,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { ChevronsDownUp, ChevronsUpDown, LayoutList } from "lucide-react";
import {
	ClinicServicesCategorySortRootItemProvider,
	ClinicServicesCategorySortRootOverlayProvider,
} from "#/client/features/settings/clinic-services/contexts/clinic-services-category-sort-item.context";
import {
	CATEGORY_SORT_DROP_ANIMATION,
	CATEGORY_SORT_MODIFIERS,
} from "#/client/features/settings/clinic-services/hooks/use-clinic-services-category-reorder";
import { useClinicServicesCategoryTree } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-category-tree";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { ItemGroup } from "#/client/shared/shadcn/components/ui/item";
import { ClinicServicesRootDragOverlay } from "./clinic-services-root-drag-overlay";
import { ClinicServicesSortableRootRow } from "./clinic-services-sortable-root-row";

export function ClinicServicesCategoryTree() {
	const {
		rootItemValues,
		rootCount,
		isSearching,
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
	} = useClinicServicesCategoryTree();

	const rootRows = rootItemValues.map((itemValue) => (
		<ClinicServicesCategorySortRootItemProvider
			key={itemValue.node.category.serviceCategoryId}
			value={itemValue}
		>
			<ClinicServicesSortableRootRow />
		</ClinicServicesCategorySortRootItemProvider>
	));

	return (
		<AppCard className="min-h-0 w-full flex-1">
			<AppCardHeader className="shrink-0">
				<AppCardTitle>
					<LayoutList
						className="size-4 shrink-0 text-primary"
						aria-hidden="true"
					/>
					<span>
						{isSearching ? `หมวดหมู่ที่เกี่ยวข้อง (${rootCount})` : "หมวดหมู่บริการคลินิก"}
					</span>
				</AppCardTitle>
				<AppCardAction className="flex-wrap justify-end">
					{hasExpandableCategories && (
						<Button
							type="button"
							variant="ghost"
							size="xs"
							aria-expanded={areAllVisibleExpanded}
							onClick={handleToggleExpandAll}
							className={BUTTON_TRANSLUCENT_HOVER}
						>
							{areAllVisibleExpanded ? (
								<ChevronsDownUp data-icon="inline-start" aria-hidden="true" />
							) : (
								<ChevronsUpDown data-icon="inline-start" aria-hidden="true" />
							)}
							<span>{areAllVisibleExpanded ? "ยุบทั้งหมด" : "ขยายทั้งหมด"}</span>
						</Button>
					)}
				</AppCardAction>
				<AppCardDescription>
					{canReorderRoots || canReorderSubcategories
						? "คลิกที่หมวดหมู่เพื่อดู แก้ไข หรือลากไอคอนด้านซ้ายเพื่อจัดลำดับ"
						: "คลิกที่หมวดหมู่เพื่อดู แก้ไข หรือจัดการรายการบริการและราคา"}
				</AppCardDescription>
			</AppCardHeader>

			<AppCardContent className="min-h-0 flex-1 overflow-hidden">
				{canReorderRoots ? (
					<DndContext
						id={dndContextId}
						sensors={sensors}
						collisionDetection={closestCenter}
						modifiers={CATEGORY_SORT_MODIFIERS}
						measuring={{
							droppable: { strategy: MeasuringStrategy.WhileDragging },
						}}
						accessibility={rootAccessibility}
						onDragStart={handleRootDragStart}
						onDragCancel={handleRootDragCancel}
						onDragEnd={handleRootDragEnd}
					>
						<SortableContext
							items={orderedRootIds}
							strategy={verticalListSortingStrategy}
						>
							<ItemGroup className="max-h-120 min-h-0 flex-1 scrollbar-thin scrollbar-thumb-secondary gap-2 overflow-y-auto p-1 pr-2 md:max-h-none">
								{rootRows}
							</ItemGroup>
						</SortableContext>
						<DragOverlay
							dropAnimation={CATEGORY_SORT_DROP_ANIMATION}
							modifiers={CATEGORY_SORT_MODIFIERS}
							style={{ height: "auto" }}
						>
							{activeDragOverlayValue ? (
								<ClinicServicesCategorySortRootOverlayProvider
									value={activeDragOverlayValue}
								>
									<ClinicServicesRootDragOverlay />
								</ClinicServicesCategorySortRootOverlayProvider>
							) : null}
						</DragOverlay>
					</DndContext>
				) : (
					<ItemGroup className="max-h-120 min-h-0 flex-1 scrollbar-thin scrollbar-thumb-secondary gap-2 overflow-y-auto p-1 pr-2 md:max-h-none">
						{rootRows}
					</ItemGroup>
				)}
			</AppCardContent>
		</AppCard>
	);
}
