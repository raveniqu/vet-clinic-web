import { ArrowLeft, Loader2, Pencil, Save } from "lucide-react";
import { useClinicServicesDetailFooter } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-detail-footer";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function ClinicServicesDetailSheetFooterServiceEdit() {
	const {
		canGoBack,
		isDetailFormDirty,
		isDetailFormEditing,
		isDetailFormPending,
		editFormId,
		handleBack,
		handleStartDetailEdit,
		handleCancelDetailEdit,
	} = useClinicServicesDetailFooter();

	if (!editFormId) return null;

	return isDetailFormEditing ? (
		<div className="flex w-full items-center justify-between gap-2">
			<Button
				type="button"
				variant="outline"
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
			{canGoBack ? (
				<Button
					type="button"
					variant="outline"
					size="sm"
					onClick={handleBack}
					className={BUTTON_TRANSLUCENT_HOVER}
				>
					<ArrowLeft data-icon="inline-start" aria-hidden="true" />
					<span>ย้อนกลับ</span>
				</Button>
			) : (
				<span />
			)}

			<Button
				type="button"
				variant="outline"
				size="sm"
				onClick={handleStartDetailEdit}
				className={BUTTON_TRANSLUCENT_HOVER}
			>
				<Pencil data-icon="inline-start" aria-hidden="true" />
				<span>แก้ไขข้อมูล</span>
			</Button>
		</>
	);
}
