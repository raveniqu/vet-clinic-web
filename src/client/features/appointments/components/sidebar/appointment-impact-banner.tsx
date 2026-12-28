import { ArrowRight } from "lucide-react";
import { useAppointmentImpactBanner } from "#/client/features/appointments/hooks/appointment/use-appointment-impact-banner";
import { AppAlert } from "#/client/shared/components/app-alert";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function AppointmentImpactBanner() {
	const { impactCount, title, description, handleOpenImpactedSheet } =
		useAppointmentImpactBanner();

	if (impactCount === 0) {
		return null;
	}

	return (
		<AppAlert
			alertType="warning"
			title={title}
			description={
				<div className="flex flex-col gap-3">
					<p className="text-xs leading-relaxed text-foreground sm:text-sm">
						{description}
					</p>
					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={handleOpenImpactedSheet}
						className={`w-full justify-between text-foreground ${BUTTON_TRANSLUCENT_HOVER}`}
					>
						<span className="tabular-nums">จัดการทีละรายการ ({impactCount})</span>
						<ArrowRight className="size-4" aria-hidden="true" />
					</Button>
				</div>
			}
		/>
	);
}
