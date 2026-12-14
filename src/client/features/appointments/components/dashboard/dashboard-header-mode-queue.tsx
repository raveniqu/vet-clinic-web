import { cn } from "cn";
import { useSidebar } from "#/client/shared/shadcn/components/ui/sidebar";
import { QueueFilterByEmergency } from "../queue/header/queue-filter-by-emergency";
import { QueueFilterByVeterinarian } from "../queue/header/queue-filter-by-veterinarian";
import { QueueFilterReset } from "../queue/header/queue-filter-reset";
import { QueueMobileFilterPopover } from "../queue/header/queue-mobile-filter-popover";
import { QueueOpenNewCaseTrigger } from "../queue/header/queue-open-new-case-trigger";
import { QueueQuickSearchPopover } from "../queue/header/queue-quick-search-popover";
import { QueueTodayAppointmentTrigger } from "../queue/header/queue-today-appointment-trigger";

export function DashboardHeaderModeQueue() {
	const { open: isSidebarOpen } = useSidebar();

	return (
		<div className="flex w-full items-center justify-end gap-2 md:justify-between md:gap-4">
			<div
				className={cn("hidden items-center gap-2 lg:flex lg:gap-4", {
					"lg:hidden xl:flex": isSidebarOpen,
				})}
			>
				<QueueFilterByVeterinarian />
				<QueueFilterByEmergency />
				<QueueFilterReset />
			</div>
			<div
				className={cn("flex w-full items-center gap-2 md:gap-4 lg:w-fit", {
					"lg:w-full xl:w-fit": isSidebarOpen,
				})}
			>
				<QueueMobileFilterPopover />
				<QueueQuickSearchPopover />
				<QueueTodayAppointmentTrigger />
				<QueueOpenNewCaseTrigger />
			</div>
		</div>
	);
}
