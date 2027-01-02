import { cn } from "cn";
import { ChevronDown, GripVertical } from "lucide-react";
import { memo } from "react";
import { useClinicServicesSortableRootRow } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-sortable-root-row";
import { GhostBadge } from "#/client/shared/components/app-badge";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "#/client/shared/shadcn/components/ui/collapsible";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { ClinicServicesSubcategorySortList } from "./clinic-services-subcategory-sort-list";

function ClinicServicesSortableRootRowBase() {
	const {
		node,
		RootCategoryIcon,
		hasChildren,
		canReorderRoot,
		effectiveExpanded,
		isTemporarilyCollapsedForDrag,
		isDragging,
		attributes,
		listeners,
		setNodeRef,
		style,
		handleOpen,
		handleOpenChange,
	} = useClinicServicesSortableRootRow();

	const rootRow = (
		<Item
			variant="muted"
			className={cn("group/row flex-nowrap gap-2", isDragging && "opacity-40")}
		>
			{canReorderRoot ? (
				<button
					type="button"
					{...attributes}
					{...listeners}
					aria-label={`ลากเพื่อจัดลำดับหมวด${node.category.categoryName}`}
					className="flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-muted-foreground transition-colors select-none hover:bg-background/80 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:cursor-grabbing"
				>
					<RootCategoryIcon
						className={cn(
							"size-4",
							isDragging
								? "hidden"
								: "block group-focus-within/row:hidden group-hover/row:hidden",
						)}
						aria-hidden="true"
					/>
					<GripVertical
						className={cn(
							"size-4",
							isDragging
								? "block"
								: "hidden group-focus-within/row:block group-hover/row:block",
						)}
						aria-hidden="true"
					/>
				</button>
			) : (
				<ItemMedia variant="icon" className="size-8 shrink-0">
					<RootCategoryIcon className="size-4" aria-hidden="true" />
				</ItemMedia>
			)}

			<Button
				type="button"
				variant="ghost"
				onClick={handleOpen}
				className="flex h-auto min-w-0 flex-1 justify-start gap-3 p-0 text-left whitespace-normal hover:bg-transparent"
			>
				<ItemContent className="min-w-0 gap-1">
					<div className="flex flex-wrap items-center gap-2">
						<ItemTitle className="text-sm font-medium text-foreground">
							{node.category.categoryName}
						</ItemTitle>
					</div>
					{node.category.description && (
						<ItemDescription className="text-xs leading-relaxed">
							{node.category.description}
						</ItemDescription>
					)}
				</ItemContent>
				<ItemActions className="shrink-0 gap-2">
					<GhostBadge className="tabular-nums">
						{node.totalServiceCount} บริการ
					</GhostBadge>
				</ItemActions>
			</Button>

			{hasChildren ? (
				<CollapsibleTrigger
					render={
						<Button
							type="button"
							variant="ghost"
							size="icon-sm"
							aria-label={`${effectiveExpanded ? "ยุบ" : "ขยาย"}หมวดย่อยของ${node.category.categoryName}`}
							className={cn(
								BUTTON_TRANSLUCENT_HOVER,
								"shrink-0 text-muted-foreground hover:text-foreground",
							)}
						/>
					}
				>
					<ChevronDown
						className="size-4 transition-transform duration-200 group-data-open/collapsible:rotate-180 motion-reduce:transition-none"
						aria-hidden="true"
					/>
				</CollapsibleTrigger>
			) : null}
		</Item>
	);

	return (
		<div
			ref={setNodeRef}
			style={style}
			className={cn(
				"motion-reduce:transition-none!",
				isDragging && "relative z-20",
			)}
		>
			{hasChildren ? (
				<Collapsible
					open={effectiveExpanded}
					onOpenChange={handleOpenChange}
					className="group/collapsible flex flex-col"
				>
					{rootRow}
					<CollapsibleContent
						className={cn(
							"h-(--collapsible-panel-height) overflow-hidden data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0",
							!isTemporarilyCollapsedForDrag &&
								!isDragging &&
								"transition-[height,opacity] duration-200 ease-out motion-reduce:transition-none",
						)}
					>
						<ClinicServicesSubcategorySortList />
					</CollapsibleContent>
				</Collapsible>
			) : (
				<div className="flex flex-col">{rootRow}</div>
			)}
		</div>
	);
}

export const ClinicServicesSortableRootRow = memo(
	ClinicServicesSortableRootRowBase,
);
