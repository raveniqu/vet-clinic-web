import type {
	CollisionDetection,
	DragEndEvent,
	DragOverEvent,
	DragStartEvent,
} from "@dnd-kit/core";
import {
	DndContext,
	DragOverlay,
	KeyboardSensor,
	PointerSensor,
	pointerWithin,
	rectIntersection,
	useSensor,
	useSensors,
} from "@dnd-kit/core";
import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { QueueKanbanDragPreview } from "#/client/features/queues/components/kanban/queue-kanban-drag-preview";
import {
	mapLaneToDefaultStatus,
	mapQueueStatusToLane,
} from "#/client/features/queues/helpers/queue-status.helper";
import { useQueueStatusTransition } from "#/client/features/queues/hooks/use-queue-status-transition";
import { useQueueBoardData } from "#/client/features/queues/hooks/use-queues";
import type { QueueLaneId } from "#/client/features/queues/models/queue-board.model";
import type { QueueEntryDto } from "#/shared/schemas/queues/queue-responses.schema";

const QUEUE_LANE_IDS: ReadonlySet<string> = new Set<QueueLaneId>([
	"WAITING",
	"IN_SERVICE",
	"ON_HOLD",
	"COMPLETED",
]);

function isQueueLaneId(
	value: string | number | undefined,
): value is QueueLaneId {
	return typeof value === "string" && QUEUE_LANE_IDS.has(value);
}

const laneCollisionDetection: CollisionDetection = (args) => {
	const pointerMatches = pointerWithin(args);
	if (pointerMatches.length > 0) {
		return pointerMatches;
	}
	return rectIntersection(args);
};

interface QueueBoardDndContextValue {
	activeEntry: QueueEntryDto | null;
	draggedQueueId: number | null;
	activeDropLaneId: QueueLaneId | null;
	canDragEntry: (entry: QueueEntryDto) => boolean;
}

const QueueBoardDndContext = createContext<QueueBoardDndContextValue | null>(
	null,
);

export function QueueBoardDndProvider({ children }: { children: ReactNode }) {
	const { queueEntriesById } = useQueueBoardData();
	const { requestTransition, isTransitioningStatus } =
		useQueueStatusTransition();

	const [draggedQueueId, setDraggedQueueId] = useState<number | null>(null);
	const [activeDropLaneId, setActiveDropLaneId] = useState<QueueLaneId | null>(
		null,
	);

	const sensors = useSensors(
		useSensor(PointerSensor, {
			activationConstraint: { distance: 6 },
		}),
		useSensor(KeyboardSensor),
	);

	const canDragEntry = useCallback(
		(entry: QueueEntryDto) =>
			entry.queueStatus !== "IN_SERVICE" &&
			entry.queueStatus !== "COMPLETED" &&
			entry.queueStatus !== "CANCELLED" &&
			!isTransitioningStatus,
		[isTransitioningStatus],
	);

	const handleDragStart = useCallback(
		(event: DragStartEvent) => {
			const data = event.active.data.current as
				| { queueEntryId?: number }
				| undefined;
			const queueEntryId = data?.queueEntryId;
			if (typeof queueEntryId !== "number") return;
			const entry = queueEntriesById.get(queueEntryId);
			if (!entry || !canDragEntry(entry)) return;
			setDraggedQueueId(queueEntryId);
		},
		[canDragEntry, queueEntriesById],
	);

	const handleDragOver = useCallback((event: DragOverEvent) => {
		const data = event.over?.data.current as { laneId?: string } | undefined;
		const laneId = data?.laneId;
		setActiveDropLaneId(isQueueLaneId(laneId) ? laneId : null);
	}, []);

	const handleDragCancel = useCallback(() => {
		setDraggedQueueId(null);
		setActiveDropLaneId(null);
	}, []);

	const handleDragEnd = useCallback(
		(event: DragEndEvent) => {
			const overData = event.over?.data.current as
				| { laneId?: string }
				| undefined;
			const activeData = event.active.data.current as
				| { queueEntryId?: number }
				| undefined;
			const laneId = overData?.laneId;
			const queueEntryId = activeData?.queueEntryId;
			setDraggedQueueId(null);
			setActiveDropLaneId(null);

			if (typeof queueEntryId !== "number" || !isQueueLaneId(laneId)) return;

			const entry = queueEntriesById.get(queueEntryId);
			if (!entry || !canDragEntry(entry)) return;
			if (mapQueueStatusToLane(entry.queueStatus) === laneId) return;

			void requestTransition(entry, mapLaneToDefaultStatus(laneId));
		},
		[canDragEntry, queueEntriesById, requestTransition],
	);

	const activeEntry =
		draggedQueueId !== null
			? (queueEntriesById.get(draggedQueueId) ?? null)
			: null;

	const value = useMemo<QueueBoardDndContextValue>(
		() => ({
			activeEntry,
			draggedQueueId,
			activeDropLaneId,
			canDragEntry,
		}),
		[activeDropLaneId, activeEntry, canDragEntry, draggedQueueId],
	);

	return (
		<QueueBoardDndContext.Provider value={value}>
			<DndContext
				sensors={sensors}
				collisionDetection={laneCollisionDetection}
				onDragStart={handleDragStart}
				onDragOver={handleDragOver}
				onDragEnd={handleDragEnd}
				onDragCancel={handleDragCancel}
			>
				{children}
				<DragOverlay dropAnimation={null}>
					{activeEntry ? <QueueKanbanDragPreview /> : null}
				</DragOverlay>
			</DndContext>
		</QueueBoardDndContext.Provider>
	);
}

export function useQueueBoardDndContext() {
	const ctx = useContext(QueueBoardDndContext);
	if (!ctx) {
		throw new Error(
			"useQueueBoardDndContext must be used inside QueueBoardDndProvider",
		);
	}
	return ctx;
}
