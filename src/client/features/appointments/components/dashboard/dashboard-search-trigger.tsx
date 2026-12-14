import { Search } from "lucide-react";
import { useDashboardSearchTrigger } from "#/client/features/appointments/hooks/use-dashboard-search-trigger";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Kbd } from "#/client/shared/shadcn/components/ui/kbd";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/client/shared/shadcn/components/ui/tooltip";

export function DashboardSearchTrigger() {
	const { isMobile, openSearch } = useDashboardSearchTrigger();

	return (
		<Tooltip>
			<TooltipTrigger
				render={
					<Button
						type="button"
						variant="ghost"
						size={isMobile ? "icon-sm" : "icon"}
						className={BUTTON_TRANSLUCENT_HOVER}
						aria-label="ค้นหานัดหมายทั้งหมด"
						onClick={openSearch}
					/>
				}
			>
				<Search className="size-4 md:size-5" aria-hidden="true" />
			</TooltipTrigger>
			<TooltipContent side="bottom" className="gap-2">
				<span>ค้นหานัดหมายทั้งหมด</span>
				{!isMobile ? <Kbd>Ctrl+K</Kbd> : null}
			</TooltipContent>
		</Tooltip>
	);
}
