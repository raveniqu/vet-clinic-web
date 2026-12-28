import { Search } from "lucide-react";
import { useReceptionSearchTrigger } from "#/client/features/reception-search/hooks/use-reception-search-trigger";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Kbd } from "#/client/shared/shadcn/components/ui/kbd";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/client/shared/shadcn/components/ui/tooltip";

export function ReceptionSearchTrigger() {
	const { isMobile, openSearch } = useReceptionSearchTrigger();

	return (
		<Tooltip>
			<TooltipTrigger
				render={
					<Button
						type="button"
						variant="ghost"
						size={isMobile ? "icon-sm" : "icon"}
						className={BUTTON_TRANSLUCENT_HOVER}
						aria-label="ค้นหานัดหมายและคิว"
						onClick={openSearch}
					/>
				}
			>
				<Search className="size-4 md:size-5" aria-hidden="true" />
			</TooltipTrigger>
			<TooltipContent side="bottom" className="gap-2">
				<span>ค้นหานัดหมายและคิว</span>
				{!isMobile ? <Kbd>Ctrl+K</Kbd> : null}
			</TooltipContent>
		</Tooltip>
	);
}
