import {
	ArrowLeftIcon,
	ArrowRightIcon,
	CheckIcon,
	Loader2Icon,
} from "lucide-react";
import { useOwnerFormShell } from "#/client/features/owners/hooks/use-owner-form-shell";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function OwnerFormActions() {
	const { currentStep, nextStep, prevStep, isSubmitting, setIsOpen, isEdit } =
		useOwnerFormShell();

	return (
		<div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
			<div className="w-full sm:w-auto">
				{currentStep > 1 ? (
					<Button
						key="owner-form-prev-step"
						type="button"
						variant="outline"
						size="sm"
						className="min-h-11 w-full sm:min-h-8 sm:w-auto"
						onClick={prevStep}
						disabled={isSubmitting}
					>
						<ArrowLeftIcon data-icon="inline-start" aria-hidden="true" />
						<span>ย้อนกลับ</span>
					</Button>
				) : (
					<Button
						key="owner-form-cancel"
						type="button"
						variant="ghost"
						size="sm"
						className="min-h-11 w-full sm:min-h-8 sm:w-auto"
						onClick={() => setIsOpen(false)}
						disabled={isSubmitting}
					>
						<span>ยกเลิก</span>
					</Button>
				)}
			</div>

			<div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
				{isEdit ? (
					<>
						{currentStep < 3 ? (
							<Button
								key="owner-form-edit-next"
								type="button"
								variant="outline"
								size="sm"
								className="min-h-11 w-full sm:min-h-8 sm:w-auto"
								onClick={nextStep}
								disabled={isSubmitting}
							>
								<span>ถัดไป</span>
								<ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
							</Button>
						) : null}
						<Button
							key="owner-form-edit-submit"
							type="submit"
							size="sm"
							className="min-h-11 w-full sm:min-h-8 sm:w-auto"
							disabled={isSubmitting}
						>
							{isSubmitting ? (
								<>
									<Loader2Icon
										data-icon="inline-start"
										className="animate-spin"
										aria-hidden="true"
									/>
									<span>กำลังบันทึก...</span>
								</>
							) : (
								<>
									<CheckIcon data-icon="inline-start" aria-hidden="true" />
									<span>บันทึกการเปลี่ยนแปลง</span>
								</>
							)}
						</Button>
					</>
				) : currentStep < 3 ? (
					<Button
						key="owner-form-create-next"
						type="button"
						size="sm"
						className="min-h-11 w-full sm:min-h-8 sm:w-auto"
						onClick={nextStep}
						disabled={isSubmitting}
					>
						<span>ขั้นตอนถัดไป</span>
						<ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
					</Button>
				) : (
					<Button
						key="owner-form-create-submit"
						type="submit"
						size="sm"
						className="min-h-11 w-full sm:min-h-8 sm:w-auto"
						disabled={isSubmitting}
					>
						{isSubmitting ? (
							<>
								<Loader2Icon
									data-icon="inline-start"
									className="animate-spin"
									aria-hidden="true"
								/>
								<span>กำลังลงทะเบียน...</span>
							</>
						) : (
							<>
								<CheckIcon data-icon="inline-start" aria-hidden="true" />
								<span>ลงทะเบียนเจ้าของสัตว์เลี้ยง</span>
							</>
						)}
					</Button>
				)}
			</div>
		</div>
	);
}
