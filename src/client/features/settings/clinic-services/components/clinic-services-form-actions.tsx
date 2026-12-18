import {
	ArrowLeft,
	ArrowRight,
	Check,
	FileEdit,
	Loader2,
	Save,
} from "lucide-react";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { useClinicServicesFormActions } from "../hooks/use-clinic-services-form-actions";

export function ClinicServicesFormActions() {
	const isMobile = useIsMobile();
	const buttonSize = isMobile ? "sm" : "default";

	const {
		currentStep,
		totalSteps,
		isSubmitting,
		isDraftSaving,
		isCreateCategoryMode,
		isInlineCategoryPending,
		inlineCategoryFormId,
		onPrevStep,
		onNextStep,
		onSaveDraft,
		onCancel,
		onCancelInlineCategory,
	} = useClinicServicesFormActions();

	if (isCreateCategoryMode) {
		return (
			<div className="flex w-full flex-wrap items-center justify-between gap-2">
				<Button
					type="button"
					variant="ghost"
					size={buttonSize}
					disabled={isInlineCategoryPending}
					onClick={onCancelInlineCategory}
					className={BUTTON_TRANSLUCENT_HOVER}
				>
					<ArrowLeft data-icon="inline-start" aria-hidden="true" />
					<span>กลับไปเลือกหมวดหมู่</span>
				</Button>
				<Button
					type="submit"
					form={inlineCategoryFormId}
					size={buttonSize}
					disabled={isInlineCategoryPending}
				>
					{isInlineCategoryPending ? (
						<Loader2
							className="animate-spin"
							data-icon="inline-start"
							aria-hidden="true"
						/>
					) : (
						<Save data-icon="inline-start" aria-hidden="true" />
					)}
					<span>บันทึกและเลือกหมวดหมู่นี้</span>
				</Button>
			</div>
		);
	}

	const isPrimarySubmitting = isSubmitting && !isDraftSaving;

	return (
		<div className="flex w-full flex-wrap items-center justify-between gap-2">
			<div>
				{currentStep > 1 ? (
					<Button
						type="button"
						variant="ghost"
						size={buttonSize}
						className={BUTTON_TRANSLUCENT_HOVER}
						onClick={onPrevStep}
						disabled={isSubmitting}
					>
						<ArrowLeft data-icon="inline-start" aria-hidden="true" />
						<span>ย้อนกลับ</span>
					</Button>
				) : (
					<Button
						type="button"
						variant="ghost"
						size={buttonSize}
						className={BUTTON_TRANSLUCENT_HOVER}
						onClick={onCancel}
						disabled={isSubmitting}
					>
						<span>ยกเลิก</span>
					</Button>
				)}
			</div>

			<div className="flex flex-wrap items-center justify-end gap-2">
				{currentStep >= 2 && (
					<Button
						type="button"
						variant="ghost"
						size={buttonSize}
						className={BUTTON_TRANSLUCENT_HOVER}
						disabled={isSubmitting}
						onClick={onSaveDraft}
					>
						{isDraftSaving ? (
							<>
								<Loader2
									className="animate-spin"
									data-icon="inline-start"
									aria-hidden="true"
								/>
								<span>กำลังบันทึกร่าง...</span>
							</>
						) : (
							<>
								<FileEdit data-icon="inline-start" aria-hidden="true" />
								<span>บันทึกร่าง</span>
							</>
						)}
					</Button>
				)}

				{currentStep < totalSteps ? (
					<Button
						type="button"
						size={buttonSize}
						onClick={onNextStep}
						disabled={isSubmitting}
					>
						<span>ขั้นตอนถัดไป</span>
						<ArrowRight data-icon="inline-end" aria-hidden="true" />
					</Button>
				) : (
					<Button type="submit" size={buttonSize} disabled={isSubmitting}>
						{isPrimarySubmitting ? (
							<>
								<Loader2
									className="animate-spin"
									data-icon="inline-start"
									aria-hidden="true"
								/>
								<span>กำลังบันทึก...</span>
							</>
						) : (
							<>
								<Check data-icon="inline-start" aria-hidden="true" />
								<span>บันทึกบริการใหม่</span>
							</>
						)}
					</Button>
				)}
			</div>
		</div>
	);
}
