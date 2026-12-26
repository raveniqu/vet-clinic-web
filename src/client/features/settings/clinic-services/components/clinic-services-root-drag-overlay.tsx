import { ChevronDown, GripVertical } from "lucide-react";
import { GhostBadge, WarningBadge } from "#/client/shared/components/app-badge";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { useClinicServicesCategorySortRootOverlayContext } from "../contexts/clinic-services-category-sort-item.context";

export function ClinicServicesRootDragOverlay() {
	const { node } = useClinicServicesCategorySortRootOverlayContext();
	const hasChildren = node.children.length > 0;

	return (
		<Item
			variant="muted"
			className="cursor-grabbing flex-nowrap gap-2 bg-muted shadow-lg"
			aria-hidden="true"
		>
			<div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-background/80 text-foreground">
				<GripVertical className="size-4" aria-hidden="true" />
			</div>

			<div className="flex min-w-0 flex-1 items-center gap-3">
				<ItemContent className="min-w-0 gap-1">
					<div className="flex flex-wrap items-center gap-2">
						<ItemTitle className="text-sm font-medium text-foreground">
							{node.category.categoryName}
						</ItemTitle>
						{node.category.status === "INACTIVE" && (
							<WarningBadge>ปิดใช้งานชั่วคราว</WarningBadge>
						)}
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
			</div>

			{hasChildren ? (
				<div className="flex size-8 shrink-0 items-center justify-center text-muted-foreground">
					<ChevronDown className="size-4" aria-hidden="true" />
				</div>
			) : null}
		</Item>
	);
}
