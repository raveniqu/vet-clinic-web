import { cn } from "cn";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function AppointmentGoCurrentRangeTrigger() {
	const isMobile = useIsMobile();
	const { selectedRange, todayDate, isCurrentToday } =
		useAppointmentsHeaderContext();

	return (
		<AppButtonLink
			to="/appointments"
			search={(prev) => ({
				...prev,
				date: todayDate,
			})}
			size={isMobile ? "sm" : "default"}
			className={cn(
				BUTTON_TRANSLUCENT_HOVER,
				"min-w-16 text-xs md:min-w-20 md:text-sm",
				!isCurrentToday &&
					"border-primary/30 bg-primary/10 text-primary shadow-md/20 inset-shadow-sm/10",
			)}
			variant="outline"
		>
			{selectedRange === "day" ? "วันนี้" : null}
			{selectedRange === "week" ? "สัปดาห์นี้" : null}
			{selectedRange === "month" ? "เดือนนี้" : null}
		</AppButtonLink>
	);
}
