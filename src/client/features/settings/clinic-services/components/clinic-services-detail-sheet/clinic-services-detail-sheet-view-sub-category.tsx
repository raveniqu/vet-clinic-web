import { ChevronRight, FolderPlus, FolderTree } from "lucide-react";
import { useClinicServicesCategorySheetView } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-category-sheet-view";
import { GhostBadge } from "#/client/shared/components/app-badge";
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
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function ClinicServicesDetailSheetViewSubCategory() {
	const { subcategories, handleOpenSubcategory, handleAddSubcategory } =
		useClinicServicesCategorySheetView();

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
				<AppCardAction>
					<Button
						type="button"
						variant="ghost"
						size="xs"
						onClick={handleAddSubcategory}
						className={BUTTON_TRANSLUCENT_HOVER}
					>
						<FolderPlus data-icon="inline-start" aria-hidden="true" />
						<span>เพิ่มหมวดย่อย</span>
					</Button>
				</AppCardAction>
				{subcategories.length === 0 && (
					<AppCardDescription>
						ยังไม่มีหมวดย่อย สามารถกด "เพิ่มหมวดย่อย" เพื่อแบ่งกลุ่มบริการให้ละเอียดขึ้น
					</AppCardDescription>
				)}
			</AppCardHeader>

			{subcategories.length > 0 && (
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
			)}
		</AppCard>
	);
}
