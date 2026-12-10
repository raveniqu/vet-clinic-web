import { AlertTriangle, ArrowRight } from "lucide-react";
import { useImpactedAppointmentsBanner } from "#/client/features/appointments-old/hooks/use-impacted-appointments-banner";
import { WarningBadge } from "#/client/shared/components/app-badge";
import {
	Alert,
	AlertAction,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function ImpactedAppointmentsBanner() {
	const {
		isVisible,
		impactedCount,
		summaryDescription,
		handleOpenImpactedSheet,
	} = useImpactedAppointmentsBanner();

	if (!isVisible) {
		return null;
	}

	return (
		<Alert
			variant="default"
			className="col-span-full shrink-0 rounded-2xl border-0 bg-warning/10 p-4 ring ring-warning/30 has-[>svg]:gap-x-4"
		>
			<AlertTriangle className="stroke-warning" aria-hidden="true" />
			<AlertTitle className="flex flex-wrap items-center gap-2 font-semibold text-foreground">
				<span>
					พบ {impactedCount} นัดหมายได้รับผลกระทบจากวันลา / บล็อกเวลา / วันหยุดคลินิก
				</span>
				<WarningBadge className="text-xs tabular-nums">
					ต้องจัดการ {impactedCount} รายการ
				</WarningBadge>
			</AlertTitle>
			<AlertDescription className="leading-relaxed text-muted-foreground">
				{summaryDescription}
			</AlertDescription>
			<AlertAction>
				<Button
					type="button"
					variant="link"
					size="sm"
					className="w-fit shrink-0 text-warning"
					onClick={handleOpenImpactedSheet}
				>
					<span>จัดการนัดที่ได้รับผลกระทบ</span>
					<ArrowRight data-icon="inline-end" aria-hidden="true" />
				</Button>
			</AlertAction>
		</Alert>
	);
}
