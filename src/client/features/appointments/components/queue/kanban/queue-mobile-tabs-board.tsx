import { QueueLaneProvider } from "#/client/features/appointments/contexts/queue/queue-lane.context";
import { useQueueMobileTabs } from "#/client/features/appointments/hooks/queue/use-queue-mobile-tabs";
import {
	AppTabsList,
	AppTabsTrigger,
} from "#/client/shared/components/app-tabs";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Tabs, TabsContent } from "#/client/shared/shadcn/components/ui/tabs";
import { QueueKanbanLane } from "./queue-kanban-lane";

export function QueueMobileTabsBoard() {
	const { lanes, activeMobileLane, activeLane, handleTabChange } =
		useQueueMobileTabs();

	return (
		<div className="col-span-full flex flex-col gap-3 md:hidden">
			<Tabs
				value={activeMobileLane}
				onValueChange={(value) => {
					if (typeof value === "string") {
						handleTabChange(value);
					}
				}}
			>
				<AppTabsList className="flex w-full scrollbar-none justify-start overflow-x-auto">
					{lanes.map((lane) => (
						<AppTabsTrigger
							key={lane.id}
							value={lane.id}
							className="shrink-0 gap-2 px-3 text-xs sm:text-sm"
						>
							<span>{lane.title}</span>
							<Badge variant="secondary" className="tabular-nums">
								{lane.count}
							</Badge>
						</AppTabsTrigger>
					))}
				</AppTabsList>

				<TabsContent value={activeLane.id}>
					<QueueLaneProvider lane={activeLane}>
						<QueueKanbanLane />
					</QueueLaneProvider>
				</TabsContent>
			</Tabs>
		</div>
	);
}
