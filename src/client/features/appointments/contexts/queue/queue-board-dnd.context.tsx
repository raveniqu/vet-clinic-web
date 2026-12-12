import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import {
	mapLaneToDefaultStatus,
	mapQueueStatusToLane,
} from "#/client/features/appointments/helpers/queue/queue-status.helper";
import { useQueueStatusTransition } from "#/client/features/appointments/hooks/queue/use-queue-status-transition";
import { useQueueBoardData } from "#/client/features/appointments/hooks/queue/use-queues";
import type { QueueLaneId } from "#/client/features/appointments/models/queue/queue-board.model";
import type { QueueEntryDto } from "#/shared/schemas/queues/queue-responses.schema";

interface QueueBoardDndContextValue {
	draggedQueueId: number | null;
	activeDropLaneId: QueueLaneId | null;
	canDragEntry: (entry: QueueEntryDto) => boolean;
	handleDragStart: (queueEntryId: number) => void;
	handleDragEnd: () => void;
	handleLaneDragOver: (laneId: QueueLaneId) => void;
	handleLaneDragLeave: (laneId: QueueLaneId) => void;
	handleLaneDrop: (laneId: QueueLaneId) => void;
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

	const canDragEntry = useCallback(
		(entry: QueueEntryDto) =>
			entry.queueStatus !== "COMPLETED" &&
			entry.queueStatus !== "CANCELLED" &&
			!isTransitioningStatus,
		[isTransitioningStatus],
	);

	const handleDragStart = useCallback((queueEntryId: number) => {
		setDraggedQueueId(queueEntryId);
	}, []);

	const handleDragEnd = useCallback(() => {
		setDraggedQueueId(null);
		setActiveDropLaneId(null);
	}, []);

	const handleLaneDragOver = useCallback(
		(laneId: QueueLaneId) => {
			if (draggedQueueId === null) return;
			setActiveDropLaneId((prev) => (prev === laneId ? prev : laneId));
		},
		[draggedQueueId],
	);

	const handleLaneDragLeave = useCallback((laneId: QueueLaneId) => {
		setActiveDropLaneId((prev) => (prev === laneId ? null : prev));
	}, []);

	const handleLaneDrop = useCallback(
		(laneId: QueueLaneId) => {
			const currentDraggedId = draggedQueueId;
			setDraggedQueueId(null);
			setActiveDropLaneId(null);
			if (currentDraggedId === null) return;

			const entry = queueEntriesById.get(currentDraggedId);
			if (!entry || !canDragEntry(entry)) return;
			if (mapQueueStatusToLane(entry.queueStatus) === laneId) return;

			void requestTransition(entry, mapLaneToDefaultStatus(laneId));
		},
		[canDragEntry, draggedQueueId, queueEntriesById, requestTransition],
	);

	const value = useMemo<QueueBoardDndContextValue>(
		() => ({
			draggedQueueId,
			activeDropLaneId,
			canDragEntry,
			handleDragStart,
			handleDragEnd,
			handleLaneDragOver,
			handleLaneDragLeave,
			handleLaneDrop,
		}),
		[
			activeDropLaneId,
			canDragEntry,
			draggedQueueId,
			handleDragEnd,
			handleDragStart,
			handleLaneDragLeave,
			handleLaneDragOver,
			handleLaneDrop,
		],
	);

	return (
		<QueueBoardDndContext.Provider value={value}>
			{children}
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
