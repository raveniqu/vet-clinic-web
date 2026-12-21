import { Search } from "lucide-react";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { EncountersActiveFilters } from "./encounters-active-filters";
import { EncountersColumnPicker } from "./encounters-column-picker";
import { EncountersMobileFilterPopover } from "./encounters-mobile-filter-popover";
import { EncountersSearchInput } from "./encounters-search-input";

export function EncountersToolbar() {
	return (
		<AppCard className="col-span-full h-fit">
			<AppCardHeader>
				<AppCardTitle>
					<Search className="size-4 shrink-0 text-primary" aria-hidden="true" />
					<span>ค้นหารายการเคสตรวจรักษา</span>
				</AppCardTitle>
				<AppCardDescription>
					ค้นหาด้วยเลขเคส, ชื่อสัตว์, รหัสสัตว์, เจ้าของหรือเบอร์
				</AppCardDescription>
				<AppCardAction>
					<EncountersColumnPicker />
				</AppCardAction>
			</AppCardHeader>
			<AppCardContent className="flex-col gap-3">
				<div className="flex items-center gap-2">
					<div className="min-w-0 flex-1">
						<EncountersSearchInput />
					</div>
					<EncountersMobileFilterPopover />
				</div>
				<EncountersActiveFilters />
			</AppCardContent>
		</AppCard>
	);
}
