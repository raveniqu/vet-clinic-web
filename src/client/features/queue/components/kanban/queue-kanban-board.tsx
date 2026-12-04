import { QueueLaneProvider } from "#/client/features/queue/contexts/queue-lane.context";
import { QUEUE_LANES } from "#/client/features/queue/models/queue.model";
import { QueueKanbanLane } from "./queue-kanban-lane";

export function QueueKanbanBoard() {
	return (
		<div className="col-span-full min-w-0 [scrollbar-width:thin] overflow-x-auto pb-2">
			<div className="grid grid-cols-[repeat(5,minmax(17rem,1fr))] items-start gap-4 p-px">
				{QUEUE_LANES.map((lane) => (
					<QueueLaneProvider key={lane.id} laneId={lane.id}>
						<QueueKanbanLane />
					</QueueLaneProvider>
				))}
			</div>
		</div>
	);
}
