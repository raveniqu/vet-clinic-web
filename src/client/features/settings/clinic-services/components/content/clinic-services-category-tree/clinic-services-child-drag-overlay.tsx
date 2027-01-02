import { GripVertical } from "lucide-react";
import { useClinicServicesCategorySortChildOverlayContext } from "#/client/features/settings/clinic-services/contexts/clinic-services-category-sort-item.context";
import { GhostBadge } from "#/client/shared/components/app-badge";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function ClinicServicesChildDragOverlay() {
	const { node } = useClinicServicesCategorySortChildOverlayContext();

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
					</div>
					<ItemDescription className="text-xs leading-relaxed">
						หมวดย่อย
						{node.category.description ? ` · ${node.category.description}` : ""}
					</ItemDescription>
				</ItemContent>
				<ItemActions className="shrink-0 gap-2">
					<GhostBadge className="tabular-nums">
						{node.directServiceCount} บริการ
					</GhostBadge>
				</ItemActions>
			</div>
		</Item>
	);
}
