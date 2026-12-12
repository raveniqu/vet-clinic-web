import { CalendarCheck } from "lucide-react";
import { useQueueTodayTrigger } from "#/client/features/appointments/hooks/queue/use-queue-today-trigger";
import { BUTTON_TRANSLUCENT_STYLE } from "#/client/shared/components/app-link";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function QueueTodayAppointmentTrigger() {
	const { isMobile, pendingCheckInCount, openTodaySheet } =
		useQueueTodayTrigger();

	return (
		<Button
			type="button"
			variant="ghost"
			size={isMobile ? "icon-sm" : "default"}
			className={BUTTON_TRANSLUCENT_STYLE}
			aria-label={
				pendingCheckInCount > 0
					? `นัดหมายวันนี้ (${pendingCheckInCount} รอเช็คอิน)`
					: "นัดหมายวันนี้"
			}
			onClick={openTodaySheet}
		>
			<CalendarCheck aria-hidden="true" />
			<span className="sr-only md:not-sr-only">นัดหมายวันนี้</span>
			{pendingCheckInCount > 0 ? (
				<Badge
					variant="secondary"
					className="hidden tabular-nums md:inline-flex"
				>
					{pendingCheckInCount}
				</Badge>
			) : null}
		</Button>
	);
}
