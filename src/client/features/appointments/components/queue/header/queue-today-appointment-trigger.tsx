import { cn } from "cn";
import { CalendarCheck } from "lucide-react";
import { useQueueTodayTrigger } from "#/client/features/appointments/hooks/queue/use-queue-today-trigger";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useSidebar } from "#/client/shared/shadcn/components/ui/sidebar";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function QueueTodayAppointmentTrigger() {
	const isMobile = useIsMobile();
	const { open: isSidebarOpen } = useSidebar();
	const { pendingCheckInCount, openTodaySheet } = useQueueTodayTrigger();

	return (
		<Button
			type="button"
			variant="outline"
			size={isMobile ? "icon-sm" : isSidebarOpen ? "default" : "default"}
			className={BUTTON_TRANSLUCENT_HOVER}
			aria-label={
				pendingCheckInCount > 0
					? `นัดหมายวันนี้ (${pendingCheckInCount} รอเช็คอิน)`
					: "นัดหมายวันนี้"
			}
			onClick={openTodaySheet}
		>
			<CalendarCheck aria-hidden="true" />
			<span
				className={cn("sr-only md:not-sr-only", {
					"md:sr-only lg:not-sr-only": isSidebarOpen,
				})}
			>
				นัดหมายวันนี้
			</span>
			{pendingCheckInCount > 0 ? (
				<Badge
					variant="secondary"
					className={cn("hidden tabular-nums md:inline-flex", {
						"md:hidden lg:inline-flex": isSidebarOpen,
					})}
				>
					{pendingCheckInCount}
				</Badge>
			) : null}
		</Button>
	);
}
