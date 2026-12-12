import { SlidersHorizontal } from "lucide-react";
import { useQueueMobileFilterPopover } from "#/client/features/appointments/hooks/queue/use-queue-mobile-filter-popover";
import { BUTTON_TRANSLUCENT_STYLE } from "#/client/shared/components/app-link";
import { AppPopoverContent } from "#/client/shared/components/app-popover";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Popover,
	PopoverTrigger,
} from "#/client/shared/shadcn/components/ui/popover";
import { QueueFilterByEmergency } from "./queue-filter-by-emergency";
import { QueueFilterByVeterinarian } from "./queue-filter-by-veterinarian";
import { QueueFilterReset } from "./queue-filter-reset";

export function QueueMobileFilterPopover() {
	const { open, setOpen, hasActiveFilters, activeFilterCount } =
		useQueueMobileFilterPopover();

	return (
		<div className="md:hidden">
			<Popover open={open} onOpenChange={setOpen}>
				<PopoverTrigger
					render={
						<Button
							type="button"
							variant={hasActiveFilters ? "secondary" : "ghost"}
							className={BUTTON_TRANSLUCENT_STYLE}
							size="icon-sm"
							aria-label="ตัวกรองคิวตรวจ"
						/>
					}
				>
					<SlidersHorizontal aria-hidden="true" />
					{hasActiveFilters ? (
						<Badge variant="default" className="tabular-nums">
							{activeFilterCount}
						</Badge>
					) : null}
				</PopoverTrigger>
				<AppPopoverContent align="end" className="w-80 gap-4 p-4">
					<p className="text-sm font-semibold">ตัวกรองคิวตรวจ</p>
					<QueueFilterByVeterinarian />
					<QueueFilterByEmergency />
					<QueueFilterReset />
				</AppPopoverContent>
			</Popover>
		</div>
	);
}
