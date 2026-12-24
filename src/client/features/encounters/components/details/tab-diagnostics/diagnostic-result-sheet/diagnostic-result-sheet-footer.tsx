import { CheckCircle2, Loader2, Save } from "lucide-react";
import { useDiagnosticResultFormContext } from "#/client/features/encounters/contexts/diagnostic-result-form.context";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppSheetFooter } from "#/client/shared/components/app-sheet";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function DiagnosticResultSheetFooter() {
	const isMobile = useIsMobile();
	const {
		canEditOrder,
		canFinalizeReview,
		isSubmitting,
		requestClose,
		submitAsResultReady,
		submitAndReviewNow,
	} = useDiagnosticResultFormContext();

	return (
		<AppSheetFooter className="flex flex-col-reverse gap-2 bg-card p-4 shadow-sm sm:flex-row sm:justify-between md:p-6">
			<Button
				type="button"
				variant="outline"
				size={isMobile ? "sm" : "default"}
				className={BUTTON_TRANSLUCENT_HOVER}
				disabled={isSubmitting}
				onClick={requestClose}
			>
				ยกเลิก
			</Button>

			<div className="flex flex-wrap items-center justify-end gap-2">
				{canFinalizeReview ? (
					<>
						<Button
							type="button"
							variant="outline"
							size={isMobile ? "sm" : "default"}
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={!canEditOrder || isSubmitting}
							onClick={submitAsResultReady}
						>
							<Save data-icon="inline-start" aria-hidden="true" />
							<span>บันทึกรอตรวจผล</span>
						</Button>

						<Button
							type="button"
							size={isMobile ? "sm" : "default"}
							disabled={!canEditOrder || isSubmitting}
							onClick={submitAndReviewNow}
						>
							{isSubmitting ? (
								<>
									<Loader2
										className="animate-spin"
										data-icon="inline-start"
										aria-hidden="true"
									/>
									<span>กำลังบันทึกและรับรองผล...</span>
								</>
							) : (
								<>
									<CheckCircle2 data-icon="inline-start" aria-hidden="true" />
									<span>บันทึกและรับรองผลทันที</span>
								</>
							)}
						</Button>
					</>
				) : (
					<Button
						type="button"
						size={isMobile ? "sm" : "default"}
						disabled={!canEditOrder || isSubmitting}
						onClick={submitAsResultReady}
					>
						{isSubmitting ? (
							<>
								<Loader2
									className="animate-spin"
									data-icon="inline-start"
									aria-hidden="true"
								/>
								<span>กำลังบันทึกผลตรวจ...</span>
							</>
						) : (
							<>
								<Save data-icon="inline-start" aria-hidden="true" />
								<span>บันทึกเป็นรอสัตวแพทย์ตรวจผล</span>
							</>
						)}
					</Button>
				)}
			</div>
		</AppSheetFooter>
	);
}
