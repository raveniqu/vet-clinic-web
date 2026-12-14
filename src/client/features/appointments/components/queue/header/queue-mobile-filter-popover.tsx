import { cn } from "cn";
import { SlidersHorizontal } from "lucide-react";
import { useQueueMobileFilterPopover } from "#/client/features/appointments/hooks/queue/use-queue-mobile-filter-popover";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppPopoverContent } from "#/client/shared/components/app-popover";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Popover,
	PopoverTrigger,
} from "#/client/shared/shadcn/components/ui/popover";
import { useSidebar } from "#/client/shared/shadcn/components/ui/sidebar";
import { QueueFilterByEmergency } from "./queue-filter-by-emergency";
import { QueueFilterByVeterinarian } from "./queue-filter-by-veterinarian";
import { QueueFilterReset } from "./queue-filter-reset";

export function QueueMobileFilterPopover() {
	const { open: isSidebarOpen } = useSidebar();
	const { open, setOpen, hasActiveFilters, activeFilterCount } =
		useQueueMobileFilterPopover();

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger
				render={
					<Button
						type="button"
						variant={hasActiveFilters ? "secondary" : "ghost"}
						className={cn("mr-auto lg:hidden", BUTTON_TRANSLUCENT_HOVER, {
							"lg:flex xl:hidden": isSidebarOpen,
						})}
						size="icon-sm"
						aria-label="ตัวกรองคิวตรวจ"
					/>
				}
			>
				<SlidersHorizontal aria-hidden="true" />
				{hasActiveFilters ? (
					<Badge variant="default" className="hidden! tabular-nums lg:block">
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
	);
}
