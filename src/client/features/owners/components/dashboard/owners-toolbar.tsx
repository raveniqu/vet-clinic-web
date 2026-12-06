import { UserRoundSearch } from "lucide-react";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { OwnersAcquisitionChannelFilter } from "./owners-acquisition-channel-filter";
import { OwnersColumnPicker } from "./owners-column-picker";
import { OwnersSearchInput } from "./owners-search-input";

export function OwnersToolbar() {
	const isMobile = useIsMobile();

	return (
		<AppCard className="h-fit">
			<AppCardHeader>
				<AppCardTitle>
					<UserRoundSearch
						className="size-4 shrink-0 text-primary"
						aria-hidden="true"
					/>
					<span>ค้นหาเจ้าของสัตว์เลี้ยง</span>
				</AppCardTitle>
				<AppCardDescription>
					ค้นหาและกรองรายชื่อเจ้าของสัตว์เลี้ยงจากฐานข้อมูล
				</AppCardDescription>
				{isMobile ? null : (
					<AppCardAction>
						<OwnersColumnPicker />
					</AppCardAction>
				)}
			</AppCardHeader>
			<AppCardContent className="flex-col gap-2 sm:flex-row sm:items-center">
				<OwnersSearchInput />
				{isMobile ? null : <OwnersAcquisitionChannelFilter />}
			</AppCardContent>
		</AppCard>
	);
}
