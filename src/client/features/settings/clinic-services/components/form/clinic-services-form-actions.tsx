import { ArrowLeft, ArrowRight, Check, FileEdit, Loader2 } from "lucide-react";
import { useClinicServicesFormActions } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-form-actions";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function ClinicServicesFormActions() {
	const isMobile = useIsMobile();
	const buttonSize = isMobile ? "sm" : "default";

	const {
		currentStep,
		totalSteps,
		isSubmitting,
		isDraftSaving,
		onPrevStep,
		onNextStep,
		onSaveDraft,
		onCancel,
	} = useClinicServicesFormActions();

	const isPrimarySubmitting = isSubmitting && !isDraftSaving;

	return (
		<div className="flex w-full flex-wrap items-center justify-between gap-2">
			<div>
				{currentStep > 1 ? (
					<Button
						type="button"
						variant="outline"
						size="sm"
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
						variant="outline"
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
						variant="outline"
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
