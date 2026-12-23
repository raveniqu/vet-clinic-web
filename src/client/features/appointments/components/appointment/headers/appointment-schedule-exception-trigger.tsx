import { cn } from "cn";
import { ClockAlert } from "lucide-react";
import { useAppointmentScheduleExceptionTrigger } from "#/client/features/appointments/hooks/appointment/use-appointment-schedule-exception-trigger";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/client/shared/shadcn/components/ui/tooltip";

export function AppointmentScheduleExceptionTrigger() {
	const {
		isMobile,
		isSidebarOpen,
		activeOnSelectedDateCount,
		totalActiveCount,
		handleOpen,
	} = useAppointmentScheduleExceptionTrigger();

	const isCompactIcon = isMobile || isSidebarOpen;
	const tooltipLabel =
		activeOnSelectedDateCount > 0
			? `จัดการเวลาพิเศษหมอ (วันนี้ ${activeOnSelectedDateCount} รายการ · ทั้งหมด ${totalActiveCount})`
			: `จัดการเวลาพิเศษ / บล็อกเวลาสัตวแพทย์ (${totalActiveCount} รายการ)`;

	return (
		<Tooltip>
			<TooltipTrigger
				render={
					<Button
						type="button"
						variant="outline"
						size={isMobile ? "icon-sm" : isSidebarOpen ? "icon" : "default"}
						aria-label="จัดการช่วงเวลาพิเศษสัตวแพทย์"
						onClick={handleOpen}
						className={cn(
							BUTTON_TRANSLUCENT_HOVER,
							"relative gap-2",
							isSidebarOpen && "lg:w-auto lg:px-3",
						)}
					/>
				}
			>
				<ClockAlert aria-hidden="true" />
				<span
					className={cn("sr-only md:not-sr-only", {
						"md:sr-only lg:not-sr-only": isSidebarOpen,
					})}
				>
					เวลาพิเศษ
				</span>
				{totalActiveCount > 0 && !isCompactIcon ? (
					<Badge variant="secondary" className="tabular-nums">
						{totalActiveCount}
					</Badge>
				) : null}
			</TooltipTrigger>
			<TooltipContent side="bottom">{tooltipLabel}</TooltipContent>
		</Tooltip>
	);
}
