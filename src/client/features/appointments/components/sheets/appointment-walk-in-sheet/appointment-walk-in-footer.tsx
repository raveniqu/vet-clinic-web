import { Loader2, Stethoscope } from "lucide-react";
import { useWalkInFooter } from "#/client/features/appointments/hooks/appointment/use-walk-in-footer";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppSheetFooter } from "#/client/shared/components/app-sheet";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function AppointmentWalkInFooter() {
	const {
		formId,
		closeWalkInSheet,
		canSubmitIntake,
		isCreatingWalkIn,
		lockHint,
	} = useWalkInFooter();

	return (
		<AppSheetFooter className="flex-col items-stretch gap-3 bg-card p-4 shadow-sm md:p-6">
			{lockHint ? (
				<p className="text-xs leading-relaxed text-muted-foreground">
					{lockHint}
				</p>
			) : null}

			<div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
				<Button
					type="button"
					variant="ghost"
					className={BUTTON_TRANSLUCENT_HOVER}
					disabled={isCreatingWalkIn}
					onClick={closeWalkInSheet}
				>
					ยกเลิก
				</Button>
				<Button
					type="submit"
					form={formId}
					variant="default"
					disabled={!canSubmitIntake}
				>
					{isCreatingWalkIn ? (
						<>
							<Loader2 className="size-4 animate-spin" aria-hidden="true" />
							<span>กำลังเปิดเคสเข้าตรวจ...</span>
						</>
					) : (
						<>
							<Stethoscope className="size-4" aria-hidden="true" />
							<span>เปิดเคส Walk-in และเข้าตรวจ</span>
						</>
					)}
				</Button>
			</div>
		</AppSheetFooter>
	);
}
