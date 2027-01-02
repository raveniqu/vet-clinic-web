import { FolderPlus, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useClinicServicesCategoryMenuActions } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-category-menu-actions";
import { AppDropdownMenuContent } from "#/client/shared/components/app-dropdown-menu";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/client/shared/shadcn/components/ui/tooltip";

export function ClinicServicesDetailSheetHeaderCategoryMenu() {
	const {
		canAddSubcategory,
		canShowDeleteCategory,
		isDeleteCategoryDisabled,
		deleteCategoryDisabledReason,
		handleStartCategoryEdit,
		handleAddSubcategory,
		handleRequestDeleteCategory,
	} = useClinicServicesCategoryMenuActions();

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						aria-label="จัดการหมวดหมู่"
						className={BUTTON_TRANSLUCENT_HOVER}
					/>
				}
			>
				<MoreHorizontal aria-hidden="true" />
			</DropdownMenuTrigger>

			<AppDropdownMenuContent align="end" className="w-auto max-w-72 min-w-56">
				<DropdownMenuGroup>
					<DropdownMenuItem onClick={handleStartCategoryEdit}>
						<Pencil aria-hidden="true" />
						<span>แก้ไขหมวดหมู่</span>
					</DropdownMenuItem>
					{canAddSubcategory && (
						<DropdownMenuItem onClick={handleAddSubcategory}>
							<FolderPlus aria-hidden="true" />
							<span>เพิ่มหมวดย่อย</span>
						</DropdownMenuItem>
					)}
				</DropdownMenuGroup>

				{canShowDeleteCategory && (
					<>
						<DropdownMenuSeparator />
						<DropdownMenuGroup>
							{isDeleteCategoryDisabled && deleteCategoryDisabledReason ? (
								<Tooltip>
									<TooltipTrigger
										render={<div className="cursor-not-allowed" />}
									>
										<DropdownMenuItem variant="destructive" disabled>
											<Trash2 aria-hidden="true" />
											<span>ลบหมวดหมู่</span>
										</DropdownMenuItem>
									</TooltipTrigger>
									<TooltipContent side="left">
										{deleteCategoryDisabledReason}
									</TooltipContent>
								</Tooltip>
							) : (
								<DropdownMenuItem
									variant="destructive"
									onClick={handleRequestDeleteCategory}
								>
									<Trash2 aria-hidden="true" />
									<span>ลบหมวดหมู่</span>
								</DropdownMenuItem>
							)}
						</DropdownMenuGroup>
					</>
				)}
			</AppDropdownMenuContent>
		</DropdownMenu>
	);
}
