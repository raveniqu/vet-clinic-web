import { cn } from "cn";
import { RotateCcw } from "lucide-react";
import { useQueueFilterReset } from "#/client/features/appointments/hooks/queue/use-queue-filter-reset";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useSidebar } from "#/client/shared/shadcn/components/ui/sidebar";

export function QueueFilterReset() {
	const { open: isSidebarOpen } = useSidebar();
	const { hasActiveFilters, resetFilters, visibleCount, totalCount } =
		useQueueFilterReset();

	if (!hasActiveFilters) {
		return null;
	}

	return (
		<div className="flex flex-wrap items-center justify-between gap-2 md:justify-start">
			<span
				className={cn("text-xs text-muted-foreground tabular-nums", {
					"hidden xl:block": !isSidebarOpen,
				})}
			>
				แสดง {visibleCount} จาก {totalCount} คิว
			</span>
			<Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
				<RotateCcw className="size-4" aria-hidden="true" />
				<span>ล้างตัวกรอง</span>
			</Button>
		</div>
	);
}
