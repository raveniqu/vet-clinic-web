import { Check } from "lucide-react";
import { useWalkInFooter } from "#/client/features/appointments-old/hooks/use-walk-in-footer";
import { AppSheetFooter } from "#/client/shared/components/app-sheet";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function WalkInFooter() {
	const {
		isCard2Unlocked,
		predictedPositionText,
		submitButtonLabel,
		handleCloseSheet,
		handleSubmitWalkInQueue,
	} = useWalkInFooter();

	return (
		<AppSheetFooter>
			<p className="text-sm text-muted-foreground tabular-nums">
				{predictedPositionText}
			</p>

			<div className="flex flex-wrap items-center justify-between gap-2">
				<Button type="button" variant="outline" onClick={handleCloseSheet}>
					ยกเลิก
				</Button>
				<Button
					type="button"
					disabled={!isCard2Unlocked}
					onClick={handleSubmitWalkInQueue}
				>
					<Check data-icon="inline-start" aria-hidden="true" />
					<span>{submitButtonLabel}</span>
				</Button>
			</div>
		</AppSheetFooter>
	);
}
