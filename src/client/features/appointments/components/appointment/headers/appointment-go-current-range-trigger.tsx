import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_IDLE,
} from "#/client/shared/components/app-link";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function AppointmentGoCurrentRangeTrigger() {
	const isMobile = useIsMobile();
	const { selectedRange, todayDate } = useAppointmentsHeaderContext();
	return (
		<AppButtonLink
			to="/appointments"
			search={(prev) => ({
				...prev,
				date: todayDate,
			})}
			size={isMobile ? "sm" : "default"}
			className={`${BUTTON_TRANSLUCENT_IDLE} min-w-16 text-xs md:min-w-20 md:text-sm`}
			variant="ghost"
			inactiveProps={{
				className:
					"bg-primary/10 shadow-primary inset-shadow-primary shadow-md/20 inset-shadow-sm/10",
			}}
		>
			{selectedRange === "day" ? "วันนี้" : null}
			{selectedRange === "week" ? "สัปดาห์นี้" : null}
			{selectedRange === "month" ? "เดือนนี้" : null}
		</AppButtonLink>
	);
}
