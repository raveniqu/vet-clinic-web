import {
	AppCard,
	AppCardContent,
	AppCardHeader,
} from "#/client/shared/components/app-card";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { QueueSummaryBodyFilterGroup } from "./queue-summary-body-filter-group";
import { QueueSummaryBodyWaitingList } from "./queue-summary-body-waiting-list";
import { QueueSummaryHeaderProgressBar } from "./queue-summary-header-progress-bar";
import { QueueSummaryHeaderProgressData } from "./queue-summary-header-progress-data";

export function QueueSummary() {
	return (
		<AppCard className="@container col-span-full h-fit p-px">
			<AppCardHeader className="gap-3 p-4">
				<QueueSummaryHeaderProgressData />
				<QueueSummaryHeaderProgressBar />
			</AppCardHeader>
			<AppCardContent className="p-3 @sm:p-4">
				<div className="flex flex-col gap-3 @xl:flex-row @xl:items-stretch">
					<QueueSummaryBodyFilterGroup />

					<Separator orientation="vertical" className="hidden @xl:block" />

					<QueueSummaryBodyWaitingList />
				</div>
			</AppCardContent>
		</AppCard>
	);
}
