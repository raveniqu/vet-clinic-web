import { QueueFilterByEmergency } from "../header/queue-filter-by-emergency";
import { QueueFilterByVeterinarian } from "../header/queue-filter-by-veterinarian";
import { QueueFilterReset } from "../header/queue-filter-reset";
import { QueueMobileFilterPopover } from "../header/queue-mobile-filter-popover";

export function QueueFiltersBar() {
	return (
		<div className="col-span-full flex flex-wrap items-center gap-2 md:gap-4">
			<div className="hidden w-full flex-wrap items-center justify-end gap-2 lg:flex lg:gap-4">
				<QueueFilterByVeterinarian />
				<QueueFilterByEmergency />
				<QueueFilterReset />
			</div>
			<div className="flex w-full items-center gap-2 lg:hidden">
				<QueueMobileFilterPopover />
			</div>
		</div>
	);
}
