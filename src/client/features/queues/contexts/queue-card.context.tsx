import type { DraggableAttributes } from "@dnd-kit/core";
import { useDraggable } from "@dnd-kit/core";
import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import type { QueueEntryDto } from "#/shared/schemas/queues/queue-responses.schema";
import { useQueueBoardDndContext } from "./queue-board-dnd.context";
import { useQueueLaneContext } from "./queue-lane.context";

interface QueueCardContextValue {
	entry: QueueEntryDto;
	draggable: boolean;
	isDragging: boolean;
	setNodeRef: (element: HTMLElement | null) => void;
	setActivatorNodeRef: (element: HTMLElement | null) => void;
	dragHandleAttributes: DraggableAttributes;
	dragHandleListeners: ReturnType<typeof useDraggable>["listeners"];
}

const QueueCardContext = createContext<QueueCardContextValue | null>(null);

export function QueueCardProvider({
	entry,
	children,
}: {
	entry: QueueEntryDto;
	children: ReactNode;
}) {
	const { dndScope } = useQueueLaneContext();
	const { draggedQueueId, canDragEntry } = useQueueBoardDndContext();
	const draggable = canDragEntry(entry);

	const { attributes, listeners, setNodeRef, setActivatorNodeRef } =
		useDraggable({
			id: `queue-card-${dndScope}-${entry.queueEntryId}`,
			disabled: !draggable,
			data: { queueEntryId: entry.queueEntryId },
		});

	const isDragging = draggedQueueId === entry.queueEntryId;

	const value = useMemo<QueueCardContextValue>(
		() => ({
			entry,
			draggable,
			isDragging,
			setNodeRef,
			setActivatorNodeRef,
			dragHandleAttributes: attributes,
			dragHandleListeners: listeners,
		}),
		[
			attributes,
			draggable,
			entry,
			isDragging,
			listeners,
			setActivatorNodeRef,
			setNodeRef,
		],
	);

	return (
		<QueueCardContext.Provider value={value}>
			{children}
		</QueueCardContext.Provider>
	);
}

export function useQueueCardContext() {
	const ctx = useContext(QueueCardContext);
	if (!ctx) {
		throw new Error(
			"useQueueCardContext must be used inside QueueCardProvider",
		);
	}
	return ctx;
}
