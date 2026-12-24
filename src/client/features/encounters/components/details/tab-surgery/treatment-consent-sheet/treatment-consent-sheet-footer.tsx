import { Check, Loader2 } from "lucide-react";
import { useTreatmentConsentFormContext } from "#/client/features/encounters/contexts/treatment-consent-form.context";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppSheetFooter } from "#/client/shared/components/app-sheet";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function TreatmentConsentSheetFooter() {
	const isMobile = useIsMobile();
	const { formId, isEditMode, isSubmitting, requestClose } =
		useTreatmentConsentFormContext();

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

			<Button
				type="submit"
				form={formId}
				size={isMobile ? "sm" : "default"}
				disabled={isSubmitting}
			>
				{isSubmitting ? (
					<>
						<Loader2
							className="animate-spin"
							data-icon="inline-start"
							aria-hidden="true"
						/>
						<span>กำลังบันทึกใบยินยอม...</span>
					</>
				) : (
					<>
						<Check data-icon="inline-start" aria-hidden="true" />
						<span>{isEditMode ? "บันทึกการแก้ไขใบยินยอม" : "ยืนยันบันทึกใบยินยอม"}</span>
					</>
				)}
			</Button>
		</AppSheetFooter>
	);
}
