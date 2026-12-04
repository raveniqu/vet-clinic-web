import { ListFilter } from "lucide-react";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { QueueQuickFilters } from "./queue-quick-filters";
import { QueueResetMockButton } from "./queue-reset-mock-button";
import { QueueSearchInput } from "./queue-search-input";
import { QueueVetFilterSelect } from "./queue-vet-filter-select";

export function QueueToolbar() {
	return (
		<AppCard className="col-span-full">
			<AppCardHeader>
				<AppCardTitle>
					<ListFilter className="size-4 text-primary" aria-hidden="true" />
					<span>ค้นหาและตัวกรองคิว</span>
				</AppCardTitle>
				<AppCardDescription>
					ทุกคอลัมน์เรียงลำดับเคสฉุกเฉิน → เร่งด่วน → ปกติ ตามเวลาที่มาถึงโดยอัตโนมัติ
				</AppCardDescription>
				<AppCardAction>
					<QueueResetMockButton />
				</AppCardAction>
			</AppCardHeader>
			<AppCardContent className="gap-4">
				<div className="flex flex-col gap-4 sm:flex-row sm:items-center">
					<QueueSearchInput />
					<QueueVetFilterSelect />
				</div>
				<QueueQuickFilters />
			</AppCardContent>
		</AppCard>
	);
}
