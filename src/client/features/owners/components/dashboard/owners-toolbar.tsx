import { UserRoundSearch } from "lucide-react";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { OwnersAcquisitionChannelFilter } from "./owners-acquisition-channel-filter";
import { OwnersColumnPicker } from "./owners-column-picker";
import { OwnersSearchInput } from "./owners-search-input";

export function OwnersToolbar() {
	return (
		<AppCard className="h-fit">
			<AppCardHeader>
				<AppCardTitle>
					<UserRoundSearch className="size-4 text-primary" aria-hidden="true" />
					<span>ค้นหาเจ้าของสัตว์เลี้ยง</span>
				</AppCardTitle>
				<AppCardDescription className="min-w-0">
					ค้นหาและกรองรายชื่อเจ้าของสัตว์เลี้ยงจากฐานข้อมูล
				</AppCardDescription>
				<AppCardAction className="self-center">
					<OwnersAcquisitionChannelFilter />
				</AppCardAction>
			</AppCardHeader>
			<AppCardContent className="flex-row">
				<OwnersSearchInput />
				<OwnersColumnPicker />
			</AppCardContent>
		</AppCard>
	);
}
