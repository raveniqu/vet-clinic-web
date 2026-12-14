import { ChevronLeft, ChevronRight } from "lucide-react";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { AppButtonLink } from "#/client/shared/components/app-link";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function AppointmentRangePaginationTrigger() {
	const isMobile = useIsMobile();
	const { prevDate, nextDate } = useAppointmentsHeaderContext();

	return (
		<div className="hidden items-center gap-2 md:flex">
			<AppButtonLink
				to="/appointments"
				search={(prev) => ({ ...prev, date: prevDate })}
				variant="ghost"
				size={isMobile ? "icon-xs" : "icon"}
			>
				<ChevronLeft className="size-4 md:size-5" />
			</AppButtonLink>
			<AppButtonLink
				to="/appointments"
				search={(prev) => ({ ...prev, date: nextDate })}
				variant="ghost"
				size={isMobile ? "icon-xs" : "icon"}
			>
				<ChevronRight className="size-4 md:size-5" />
			</AppButtonLink>
		</div>
	);
}
