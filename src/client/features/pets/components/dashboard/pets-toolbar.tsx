import { Search } from "lucide-react";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { PetSearchInput } from "./pet-search-input";
import { PetsColumnPicker } from "./pets-column-picker";
import { PetsOwnerFilterChip } from "./pets-owner-filter-chip";

export function PetsToolbar() {
	const isMobile = useIsMobile();

	return (
		<AppCard className="h-fit">
			<AppCardHeader>
				<AppCardTitle>
					<Search className="size-4 shrink-0 text-primary" aria-hidden="true" />
					<span>ค้นหาสัตว์เลี้ยง</span>
				</AppCardTitle>
				<AppCardDescription>
					ค้นหารายการสัตว์เลี้ยงด้วยชื่อสัตว์เลี้ยง หรือรหัสสัตว์เลี้ยง (PET-...)
				</AppCardDescription>
				{isMobile ? null : (
					<AppCardAction>
						<PetsColumnPicker />
					</AppCardAction>
				)}
			</AppCardHeader>
			<AppCardContent className="flex-col gap-3">
				<PetSearchInput />
				<PetsOwnerFilterChip />
			</AppCardContent>
		</AppCard>
	);
}
