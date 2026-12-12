import { QueueLaneProvider } from "#/client/features/appointments/contexts/queue/queue-lane.context";
import { QUEUE_LANES } from "#/client/features/appointments/models/queue/queue-board.model";
import { QueueKanbanLane } from "./queue-kanban-lane";

export function QueueKanbanBoard() {
	return (
		<div className="col-span-full hidden min-w-0 scrollbar-none overflow-x-auto md:block">
			<div className="grid grid-cols-[repeat(4,minmax(22rem,1fr))] items-start gap-4 p-1">
				{QUEUE_LANES.map((lane) => (
					<QueueLaneProvider key={lane.id} lane={lane}>
						<QueueKanbanLane />
					</QueueLaneProvider>
				))}
			</div>
		</div>
	);
}
