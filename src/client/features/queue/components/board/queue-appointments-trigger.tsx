import { CalendarCheck } from "lucide-react";
import { useQueueScreen } from "#/client/features/queue/hooks/use-queue-screen";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function QueueAppointmentsTrigger() {
	const { pendingCheckInCount, openAppointmentsSheet } = useQueueScreen();

	return (
		<Button type="button" variant="outline" onClick={openAppointmentsSheet}>
			<CalendarCheck data-icon="inline-start" aria-hidden="true" />
			<span>นัดหมายวันนี้</span>
			{pendingCheckInCount > 0 ? (
				<Badge variant="secondary" className="tabular-nums">
					{pendingCheckInCount}
				</Badge>
			) : null}
		</Button>
	);
}
