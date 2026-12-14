import { AlertTriangle, Siren } from "lucide-react";
import { useQueueSummaryHeaderProgressData } from "#/client/features/appointments/hooks/queue/use-queue-summary-header-progress-data";
import {
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";

export function QueueSummaryHeaderProgressData() {
	const {
		activeTotalCount,
		emergencyActiveCount,
		urgentActiveCount,
		hasUrgencyBadges,
	} = useQueueSummaryHeaderProgressData();

	return (
		<div className="flex flex-wrap items-center justify-between gap-2">
			<h2 className="flex items-baseline gap-2">
				<span className="text-2xl leading-none font-bold tracking-tight text-foreground tabular-nums">
					{activeTotalCount}
				</span>
				<span className="text-sm font-medium text-muted-foreground">
					{activeTotalCount > 0 ? "คิวที่กำลังดูแล" : "ยังไม่มีคิวที่กำลังดูแล"}
				</span>
			</h2>

			{hasUrgencyBadges ? (
				<div className="flex flex-wrap items-center gap-2">
					{emergencyActiveCount > 0 ? (
						<NegativeBadge className="tabular-nums">
							<Siren aria-hidden="true" />
							<span>ฉุกเฉิน {emergencyActiveCount}</span>
						</NegativeBadge>
					) : null}
					{urgentActiveCount > 0 ? (
						<WarningBadge className="tabular-nums">
							<AlertTriangle aria-hidden="true" />
							<span>เร่งด่วน {urgentActiveCount}</span>
						</WarningBadge>
					) : null}
				</div>
			) : null}
		</div>
	);
}
