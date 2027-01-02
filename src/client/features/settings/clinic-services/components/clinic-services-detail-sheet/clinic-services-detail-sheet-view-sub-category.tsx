import { ChevronRight, FolderTree } from "lucide-react";
import { useClinicServicesCategorySheetView } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-category-sheet-view";
import { GhostBadge } from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function ClinicServicesDetailSheetViewSubCategory() {
	const { subcategories, handleOpenSubcategory } =
		useClinicServicesCategorySheetView();

	if (subcategories.length === 0) return null;

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<FolderTree
						className="size-4 shrink-0 text-primary"
						aria-hidden="true"
					/>
					<span>หมวดย่อยภายใต้หมวดนี้ ({subcategories.length})</span>
				</AppCardTitle>
			</AppCardHeader>

			<AppCardContent>
				<ItemGroup className="gap-2">
					{subcategories.map((sub) => (
						<button
							key={sub.category.serviceCategoryId}
							type="button"
							onClick={() =>
								handleOpenSubcategory(sub.category.serviceCategoryId)
							}
							className="w-full cursor-pointer rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
						>
							<Item
								variant="muted"
								className="gap-3 px-4 py-3 transition-colors hover:bg-muted/80"
							>
								<ItemContent className="min-w-0 gap-1">
									<ItemTitle className="text-sm font-medium text-foreground">
										{sub.category.categoryName}
									</ItemTitle>
									<ItemDescription className="text-xs leading-relaxed">
										{sub.category.description ?? "หมวดย่อยภายใต้หมวดนี้"}
									</ItemDescription>
								</ItemContent>
								<ItemActions className="shrink-0 gap-2">
									<GhostBadge className="tabular-nums">
										{sub.serviceCount} บริการ
									</GhostBadge>
									<ChevronRight
										className="size-4 text-muted-foreground"
										aria-hidden="true"
									/>
								</ItemActions>
							</Item>
						</button>
					))}
				</ItemGroup>
			</AppCardContent>
		</AppCard>
	);
}
