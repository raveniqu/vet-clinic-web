import { Pencil, Plus, Trash2 } from "lucide-react";
import { useClinicServicesDetailFooter } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-detail-footer";
import {
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function ClinicServicesDetailSheetFooterCategoryServices() {
	const {
		canShowDeleteCategory,
		deleteCategoryDisabledReason,
		isDeleteCategoryDisabled,
		handleClose,
		handleEditCategory,
		handleAddServiceInCategory,
		handleRequestDeleteCategory,
	} = useClinicServicesDetailFooter();
	return (
		<>
			<div className="flex flex-wrap items-center gap-2">
				<Button
					type="button"
					variant="ghost"
					size="sm"
					onClick={handleEditCategory}
					className={BUTTON_TRANSLUCENT_HOVER}
				>
					<Pencil data-icon="inline-start" aria-hidden="true" />
					<span>แก้ไขหมวดหมู่</span>
				</Button>
				{canShowDeleteCategory && (
					<Button
						type="button"
						variant="ghost"
						size="sm"
						disabled={isDeleteCategoryDisabled}
						title={deleteCategoryDisabledReason}
						aria-label={deleteCategoryDisabledReason ?? "ลบหมวดหมู่"}
						onClick={handleRequestDeleteCategory}
						className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
					>
						<Trash2 data-icon="inline-start" aria-hidden="true" />
						<span>ลบหมวดหมู่</span>
					</Button>
				)}
			</div>

			<div className="flex flex-wrap items-center gap-2">
				<Button
					type="button"
					variant="ghost"
					size="sm"
					onClick={handleClose}
					className={BUTTON_TRANSLUCENT_HOVER}
				>
					ปิดหน้าต่าง
				</Button>
				<Button type="button" size="sm" onClick={handleAddServiceInCategory}>
					<Plus data-icon="inline-start" aria-hidden="true" />
					<span>เพิ่มบริการในหมวดนี้</span>
				</Button>
			</div>
		</>
	);
}
