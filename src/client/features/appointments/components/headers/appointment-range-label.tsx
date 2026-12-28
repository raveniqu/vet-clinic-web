import { cn } from "cn";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { useSidebar } from "#/client/shared/shadcn/components/ui/sidebar";

export function AppointmentRangeLabel() {
	const { open: isSidebarOpen } = useSidebar();
	const { dateLabel } = useAppointmentsHeaderContext();

	return (
		<p
			className={cn("hidden lg:block lg:text-xl", {
				"lg:hidden xl:block": isSidebarOpen,
			})}
		>
			{dateLabel}
		</p>
	);
}
