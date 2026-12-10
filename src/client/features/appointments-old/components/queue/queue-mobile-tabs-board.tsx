import { QueueLaneProvider } from "#/client/features/appointments-old/contexts/queue-lane.context";
import { useQueueMobileTabs } from "#/client/features/appointments-old/hooks/use-queue-mobile-tabs";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "#/client/shared/shadcn/components/ui/tabs";
import { QueueKanbanLane } from "./queue-kanban-lane";

export function QueueMobileTabsBoard() {
	const { laneTabs, mobileActiveLane, handleTabChange } = useQueueMobileTabs();

	return (
		<Tabs
			value={mobileActiveLane}
			onValueChange={handleTabChange}
			className="col-span-full gap-4"
		>
			<TabsList className="w-full justify-start overflow-x-auto">
				{laneTabs.map((tab) => (
					<TabsTrigger key={tab.id} value={tab.id} className="shrink-0">
						<span>{tab.title}</span>
						<Badge variant="secondary" className="tabular-nums">
							{tab.count}
						</Badge>
					</TabsTrigger>
				))}
			</TabsList>

			{laneTabs.map((tab) => (
				<TabsContent key={tab.id} value={tab.id}>
					<QueueLaneProvider laneId={tab.id}>
						<QueueKanbanLane />
					</QueueLaneProvider>
				</TabsContent>
			))}
		</Tabs>
	);
}
