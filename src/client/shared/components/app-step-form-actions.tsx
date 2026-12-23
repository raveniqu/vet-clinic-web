import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export interface AppStepFormActionsProps {
	readonly keyPrefix: string;
	readonly currentStep: number;
	readonly totalSteps: number;
	readonly isEdit: boolean;
	readonly isSubmitting: boolean;
	readonly onPrevStep: () => void;
	readonly onNextStep: () => void;
	readonly onCancel: () => void;
	readonly onQuickSubmit?: () => void;
	readonly quickSubmitLabel?: string;
	readonly createSubmitLabel: string;
	readonly editSubmitLabel?: string;
}

export function AppStepFormActions({
	keyPrefix,
	currentStep,
	totalSteps,
	isEdit,
	isSubmitting,
	onPrevStep,
	onNextStep,
	onCancel,
	onQuickSubmit,
	quickSubmitLabel = "ลงทะเบียนทันที",
	createSubmitLabel,
	editSubmitLabel = "บันทึกการเปลี่ยนแปลง",
}: AppStepFormActionsProps) {
	const isMobile = useIsMobile();
	const buttonSize = isMobile ? "sm" : "default";

	return (
		<div className="flex w-full flex-wrap items-center justify-between gap-2">
			<div>
				{currentStep > 1 ? (
					<Button
						key={`${keyPrefix}-prev-step`}
						type="button"
						variant="outline"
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
						key={`${keyPrefix}-cancel`}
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
				{isEdit ? (
					<>
						{currentStep < totalSteps ? (
							<Button
								key={`${keyPrefix}-edit-next`}
								type="button"
								variant="ghost"
								size={buttonSize}
								className={BUTTON_TRANSLUCENT_HOVER}
								onClick={onNextStep}
								disabled={isSubmitting}
							>
								<span>ถัดไป</span>
								<ArrowRight data-icon="inline-end" aria-hidden="true" />
							</Button>
						) : null}
						<Button
							key={`${keyPrefix}-edit-submit`}
							type="submit"
							size={buttonSize}
							disabled={isSubmitting}
						>
							{isSubmitting ? (
								<>
									<Loader2
										data-icon="inline-start"
										className="animate-spin"
										aria-hidden="true"
									/>
									<span>กำลังบันทึก...</span>
								</>
							) : (
								<>
									<Check data-icon="inline-start" aria-hidden="true" />
									<span>{editSubmitLabel}</span>
								</>
							)}
						</Button>
					</>
				) : currentStep < totalSteps ? (
					<>
						{onQuickSubmit ? (
							<Button
								key={`${keyPrefix}-create-quick-submit`}
								type="button"
								variant="outline"
								size={buttonSize}
								className={BUTTON_TRANSLUCENT_HOVER}
								onClick={onQuickSubmit}
								disabled={isSubmitting}
							>
								{isSubmitting ? (
									<>
										<Loader2
											data-icon="inline-start"
											className="animate-spin"
											aria-hidden="true"
										/>
										<span>กำลังลงทะเบียน...</span>
									</>
								) : (
									<>
										<Check data-icon="inline-start" aria-hidden="true" />
										<span>{quickSubmitLabel}</span>
									</>
								)}
							</Button>
						) : null}
						<Button
							key={`${keyPrefix}-create-next`}
							type="button"
							size={buttonSize}
							onClick={onNextStep}
							disabled={isSubmitting}
						>
							<span>ขั้นตอนถัดไป</span>
							<ArrowRight data-icon="inline-end" aria-hidden="true" />
						</Button>
					</>
				) : (
					<Button
						key={`${keyPrefix}-create-submit`}
						type="submit"
						size={buttonSize}
						disabled={isSubmitting}
					>
						{isSubmitting ? (
							<>
								<Loader2
									data-icon="inline-start"
									className="animate-spin"
									aria-hidden="true"
								/>
								<span>กำลังลงทะเบียน...</span>
							</>
						) : (
							<>
								<Check data-icon="inline-start" aria-hidden="true" />
								<span>{createSubmitLabel}</span>
							</>
						)}
					</Button>
				)}
			</div>
		</div>
	);
}
