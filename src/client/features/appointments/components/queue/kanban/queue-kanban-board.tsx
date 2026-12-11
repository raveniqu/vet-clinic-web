import { QueueLaneProvider } from "#/client/features/appointments/contexts/queue/queue-lane.context";
import { QUEUE_LANES } from "#/client/features/appointments/models/queue.model";
import { QueueKanbanLane } from "./queue-kanban-lane";

export function QueueKanbanBoard() {
	return (
		<div className="col-span-full min-w-0 scrollbar-none overflow-x-auto">
			<div className="grid grid-cols-[repeat(4,minmax(24rem,1fr))] items-start gap-4 p-px">
				{QUEUE_LANES.map((lane) => (
					<QueueLaneProvider key={lane.id} laneId={lane.id}>
						<QueueKanbanLane />
					</QueueLaneProvider>
				))}
			</div>
		</div>
	);
}
