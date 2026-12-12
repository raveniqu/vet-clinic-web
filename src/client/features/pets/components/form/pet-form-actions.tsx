import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { usePetFormShell } from "#/client/features/pets/hooks/use-pet-form-shell";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function PetFormActions() {
	const {
		currentStep,
		nextStep,
		prevStep,
		submitForm,
		isSubmitting,
		setIsOpen,
		isEdit,
	} = usePetFormShell();

	const isMobile = useIsMobile();

	return (
		<div className="flex w-full flex-wrap items-center justify-between gap-2">
			<div>
				{currentStep > 1 ? (
					<Button
						key="pet-form-prev-step"
						type="button"
						variant="ghost"
						size={isMobile ? "sm" : "default"}
						onClick={prevStep}
						disabled={isSubmitting}
						className={BUTTON_TRANSLUCENT_HOVER}
					>
						<ArrowLeft data-icon="inline-start" aria-hidden="true" />
						<span>ย้อนกลับ</span>
					</Button>
				) : (
					<Button
						key="pet-form-cancel"
						type="button"
						variant="ghost"
						size={isMobile ? "sm" : "default"}
						onClick={() => setIsOpen(false)}
						disabled={isSubmitting}
						className={BUTTON_TRANSLUCENT_HOVER}
					>
						<span>ยกเลิก</span>
					</Button>
				)}
			</div>

			<div className="flex flex-wrap items-center justify-end gap-2">
				{isEdit ? (
					<>
						{currentStep < 2 ? (
							<Button
								key="pet-form-edit-next"
								type="button"
								variant="ghost"
								className={BUTTON_TRANSLUCENT_HOVER}
								size={isMobile ? "sm" : "default"}
								onClick={nextStep}
								disabled={isSubmitting}
							>
								<span>ถัดไป</span>
								<ArrowRight data-icon="inline-end" aria-hidden="true" />
							</Button>
						) : null}
						<Button
							key="pet-form-edit-submit"
							type="submit"
							size={isMobile ? "sm" : "default"}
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
									<span>บันทึกการเปลี่ยนแปลง</span>
								</>
							)}
						</Button>
					</>
				) : currentStep < 2 ? (
					<>
						<Button
							key="pet-form-create-quick-submit"
							type="button"
							variant="ghost"
							size={isMobile ? "sm" : "default"}
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={() => void submitForm()}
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
									<span>ลงทะเบียนทันที</span>
								</>
							)}
						</Button>
						<Button
							key="pet-form-create-next"
							type="button"
							onClick={nextStep}
							size={isMobile ? "sm" : "default"}
							disabled={isSubmitting}
						>
							<span>ขั้นตอนถัดไป</span>
							<ArrowRight data-icon="inline-end" aria-hidden="true" />
						</Button>
					</>
				) : (
					<Button
						key="pet-form-create-submit"
						type="submit"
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
								<span>ลงทะเบียนสัตว์เลี้ยง</span>
							</>
						)}
					</Button>
				)}
			</div>
		</div>
	);
}
