import { QueueFilterByEmergency } from "../queue/header/queue-filter-by-emergency";
import { QueueFilterByVeterinarian } from "../queue/header/queue-filter-by-veterinarian";
import { QueueFilterReset } from "../queue/header/queue-filter-reset";
import { QueueMobileFilterPopover } from "../queue/header/queue-mobile-filter-popover";
import { QueueOpenNewCaseTrigger } from "../queue/header/queue-open-new-case-trigger";
import { QueueQuickSearchPopover } from "../queue/header/queue-quick-search-popover";
import { QueueTodayAppointmentTrigger } from "../queue/header/queue-today-appointment-trigger";

export function DashboardHeaderModeQueue() {
	return (
		<div className="flex w-full items-center justify-end gap-2 md:justify-between md:gap-4">
			<div className="hidden items-center gap-2 md:flex lg:gap-4">
				<QueueFilterByVeterinarian />
				<QueueFilterByEmergency />
				<QueueFilterReset />
			</div>
			<div className="flex items-center gap-2 md:gap-4">
				<QueueMobileFilterPopover />
				<QueueQuickSearchPopover />
				<QueueTodayAppointmentTrigger />
				<QueueOpenNewCaseTrigger />
			</div>
		</div>
	);
}
