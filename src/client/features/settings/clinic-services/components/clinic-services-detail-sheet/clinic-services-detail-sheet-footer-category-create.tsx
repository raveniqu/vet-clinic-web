import { ArrowLeft, Loader2, Save } from "lucide-react";
import { useClinicServicesDetailFooter } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-detail-footer";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function ClinicServicesDetailSheetFooterCategoryCreate() {
	const {
		canGoBack,
		categoryFormId,
		isDetailFormPending,
		handleBack,
		handleCancelCategoryForm,
	} = useClinicServicesDetailFooter();

	return (
		<>
			{canGoBack ? (
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={isDetailFormPending}
					onClick={handleBack}
					className={BUTTON_TRANSLUCENT_HOVER}
				>
					<ArrowLeft data-icon="inline-start" aria-hidden="true" />
					<span>ย้อนกลับ</span>
				</Button>
			) : (
				<Button
					type="button"
					variant="ghost"
					size="sm"
					disabled={isDetailFormPending}
					onClick={handleCancelCategoryForm}
					className={BUTTON_TRANSLUCENT_HOVER}
				>
					ยกเลิก
				</Button>
			)}

			<Button
				type="submit"
				form={categoryFormId}
				size="sm"
				disabled={isDetailFormPending}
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
				<span>สร้างหมวดหมู่ใหม่</span>
			</Button>
		</>
	);
}
