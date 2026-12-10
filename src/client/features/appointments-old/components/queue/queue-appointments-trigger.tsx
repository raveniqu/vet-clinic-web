import { CalendarCheck } from "lucide-react";
import { useQueueScreen } from "#/client/features/appointments-old/hooks/use-queue-screen";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function QueueAppointmentsTrigger() {
	const { pendingCheckInCount, openAppointmentsSheet } = useQueueScreen();
	const isMobile = useIsMobile();

	return (
		<Button
			type="button"
			variant="ghost"
			onClick={openAppointmentsSheet}
			size={isMobile ? "icon-sm" : "default"}
			className={BUTTON_TRANSLUCENT_CLASSNAME}
		>
			<CalendarCheck data-icon="inline-start" aria-hidden="true" />
			<span className="sr-only md:not-sr-only">นัดหมายวันนี้</span>
			<span className="hidden md:block">
				{pendingCheckInCount > 0 ? (
					<Badge variant="secondary" className="tabular-nums">
						{pendingCheckInCount}
					</Badge>
				) : null}
			</span>
		</Button>
	);
}
