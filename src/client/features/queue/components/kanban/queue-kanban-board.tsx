import { QueueLaneProvider } from "#/client/features/queue/contexts/queue-lane.context";
import { QUEUE_LANES } from "#/client/features/queue/models/queue.model";
import { QueueKanbanLane } from "./queue-kanban-lane";

export function QueueKanbanBoard() {
	return (
		<div className="col-span-full overflow-x-auto pb-2">
			<div className="grid grid-cols-5 items-start gap-3 p-px xl:min-w-0">
				{QUEUE_LANES.map((lane) => (
					<QueueLaneProvider key={lane.id} laneId={lane.id}>
						<QueueKanbanLane />
					</QueueLaneProvider>
				))}
			</div>
		</div>
	);
}
