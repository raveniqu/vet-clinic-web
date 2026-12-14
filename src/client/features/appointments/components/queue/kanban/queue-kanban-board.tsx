import { QueueLaneProvider } from "#/client/features/appointments/contexts/queue/queue-lane.context";
import { useQueueKanbanBoard } from "#/client/features/appointments/hooks/queue/use-queue-kanban-board";
import { QueueKanbanLane } from "./queue-kanban-lane";

export function QueueKanbanBoard() {
	const { lanes, registerKanbanLaneRef } = useQueueKanbanBoard();

	return (
		<div className="col-span-full hidden min-w-0 scrollbar-none overflow-x-auto md:block">
			<div className="grid grid-cols-[repeat(4,minmax(22rem,1fr))] items-start gap-4 p-px">
				{lanes.map((lane) => (
					<div
						key={lane.id}
						ref={(el) => registerKanbanLaneRef(lane.id, el)}
						className="min-w-0"
					>
						<QueueLaneProvider lane={lane}>
							<QueueKanbanLane />
						</QueueLaneProvider>
					</div>
				))}
			</div>
		</div>
	);
}
