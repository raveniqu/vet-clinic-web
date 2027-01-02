import { Loader2, Pencil, Save, Trash2 } from "lucide-react";
import { useClinicServicesDetailFooter } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-detail-footer";
import {
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function ClinicServicesDetailSheetFooterCategoryEdit() {
	const {
		canShowDeleteCategory,
		isDeleteCategoryDisabled,
		isDetailFormDirty,
		isDetailFormEditing,
		isDetailFormPending,
		deleteCategoryDisabledReason,
		editFormId,
		handleClose,
		handleRequestDeleteCategory,
		handleStartDetailEdit,
		handleCancelDetailEdit,
	} = useClinicServicesDetailFooter();

	if (!editFormId) return null;

	return isDetailFormEditing ? (
		<div className="flex w-full items-center justify-between gap-2">
			<Button
				type="button"
				variant="ghost"
				size="sm"
				disabled={isDetailFormPending}
				onClick={handleCancelDetailEdit}
				className={BUTTON_TRANSLUCENT_HOVER}
			>
				ยกเลิก
			</Button>
			<Button
				type="submit"
				form={editFormId}
				size="sm"
				disabled={!isDetailFormDirty || isDetailFormPending}
			>
				{isDetailFormPending ? (
					<Loader2
						className="animate-spin"
						data-icon="inline-start"
						aria-hidden="true"
					/>
				) : (
					<Save data-icon="inline-start" aria-hidden="true" />
				)}
				<span>บันทึกการเปลี่ยนแปลง</span>
			</Button>
		</div>
	) : (
		<>
			<div>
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
				<Button
					type="button"
					variant="ghost"
					size="sm"
					onClick={handleStartDetailEdit}
					className={BUTTON_TRANSLUCENT_HOVER}
				>
					<Pencil data-icon="inline-start" aria-hidden="true" />
					<span>แก้ไขข้อมูล</span>
				</Button>
			</div>
		</>
	);
}
