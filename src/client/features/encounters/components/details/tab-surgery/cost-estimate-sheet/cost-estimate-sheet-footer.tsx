import { Check, Loader2 } from "lucide-react";
import { useCostEstimateFormContext } from "#/client/features/encounters/contexts/cost-estimate-form.context";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppSheetFooter } from "#/client/shared/components/app-sheet";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function CostEstimateSheetFooter() {
	const isMobile = useIsMobile();
	const { formId, lines, totals, canSubmit, isSubmitting, requestClose } =
		useCostEstimateFormContext();

	return (
		<AppSheetFooter className="flex flex-col gap-3 bg-card p-4 shadow-sm md:p-6">
			<div className="flex flex-wrap items-center justify-between gap-2 text-sm">
				<span className="text-muted-foreground tabular-nums">
					จำนวน {lines.length} รายการ
				</span>
				<span className="font-semibold text-foreground tabular-nums">
					ช่วงราคาประมาณการรวม {totals.rangeLabel}
				</span>
			</div>

			<div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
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

				<Button
					type="submit"
					form={formId}
					size={isMobile ? "sm" : "default"}
					disabled={!canSubmit || isSubmitting}
				>
					{isSubmitting ? (
						<>
							<Loader2
								className="animate-spin"
								data-icon="inline-start"
								aria-hidden="true"
							/>
							<span>กำลังบันทึกใบประเมิน...</span>
						</>
					) : (
						<>
							<Check data-icon="inline-start" aria-hidden="true" />
							<span>บันทึกใบประเมินค่ารักษา</span>
						</>
					)}
				</Button>
			</div>
		</AppSheetFooter>
	);
}
