import { cn } from "cn";
import { CalendarCheck } from "lucide-react";
import { useAppointmentTodayTrigger } from "#/client/features/appointments/hooks/appointment/use-appointment-today-trigger";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useSidebar } from "#/client/shared/shadcn/components/ui/sidebar";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function AppointmentTodayTrigger() {
	const isMobile = useIsMobile();
	const { open: isSidebarOpen } = useSidebar();
	const { pendingTodayCount, openTodaySheet } = useAppointmentTodayTrigger();

	return (
		<Button
			type="button"
			variant="outline"
			size={isMobile ? "icon-sm" : "default"}
			className={BUTTON_TRANSLUCENT_HOVER}
			aria-label={
				pendingTodayCount > 0
					? `นัดหมายวันนี้ (${pendingTodayCount} รอเข้าตรวจ)`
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
			{pendingTodayCount > 0 ? (
				<Badge
					variant="secondary"
					className={cn("hidden tabular-nums md:inline-flex", {
						"md:hidden lg:inline-flex": isSidebarOpen,
					})}
				>
					{pendingTodayCount}
				</Badge>
			) : null}
		</Button>
	);
}
