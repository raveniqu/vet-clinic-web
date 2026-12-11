import type { DragEvent } from "react";
import { useCallback, useMemo } from "react";
import type {
	QueuePriorityLevelDto,
	QueueStatusDto,
} from "#/shared/schemas/queues.schema";
import { useQueueBoardContext } from "../../contexts/queue/queue-board.context";
import { useQueueCardContext } from "../../contexts/queue/queue-card.context";
import {
	getNextPrimaryAction,
	getQueueTransitionActionLabel,
	getSecondaryTransitions,
} from "../../models/queue.helper";

export function useQueueCard() {
	const entry = useQueueCardContext();
	const {
		draggedQueueId,
		setDraggedQueueId,
		setDragOverLaneId,
		openDetailSheet,
		openEncounterWorkspace,
		requestCancelQueue,
		requestStatusTransition,
	} = useQueueBoardContext();

	const isTerminalStatus =
		entry.queueStatus === "COMPLETED" || entry.queueStatus === "CANCELLED";

	const priorityBadgeKind: QueuePriorityLevelDto =
		!isTerminalStatus &&
		(entry.priorityLevel === "EMERGENCY" || entry.priorityLevel === "URGENT")
			? entry.priorityLevel
			: "NORMAL";

	const statusSubBadgeKind: QueueStatusDto | null =
		entry.queueStatus === "ON_HOLD" || entry.queueStatus === "CANCELLED"
			? entry.queueStatus
			: null;

	const primaryAction = useMemo(
		() => getNextPrimaryAction(entry.queueStatus),
		[entry.queueStatus],
	);

	const secondaryActions = useMemo(
		() =>
			getSecondaryTransitions(entry.queueStatus).map((status) => ({
				status,
				label: getQueueTransitionActionLabel(status, entry.queueStatus),
				isDestructive: status === "CANCELLED",
			})),
		[entry.queueStatus],
	);

	const handleDragStart = useCallback(
		(event: DragEvent<HTMLDivElement>) => {
			event.dataTransfer.effectAllowed = "move";
			event.dataTransfer.setData("text/plain", String(entry.queueEntryId));
			setDraggedQueueId(entry.queueEntryId);
		},
		[entry.queueEntryId, setDraggedQueueId],
	);

	const handleDragEnd = useCallback(() => {
		setDraggedQueueId(null);
		setDragOverLaneId(null);
	}, [setDragOverLaneId, setDraggedQueueId]);

	const handleOpenDetail = useCallback(() => {
		openDetailSheet(entry.queueEntryId);
	}, [entry.queueEntryId, openDetailSheet]);

	const handleOpenEncounter = useCallback(() => {
		void openEncounterWorkspace(entry.queueEntryId);
	}, [entry.queueEntryId, openEncounterWorkspace]);

	const handleSelectTransition = useCallback(
		(targetStatus: QueueStatusDto) => {
			if (targetStatus === "CANCELLED") {
				requestCancelQueue(entry.queueEntryId);
				return;
			}
			requestStatusTransition(entry.queueEntryId, targetStatus);
		},
		[entry.queueEntryId, requestCancelQueue, requestStatusTransition],
	);

	const handlePrimaryAction = useCallback(() => {
		if (!primaryAction) return;
		requestStatusTransition(entry.queueEntryId, primaryAction.targetStatus);
	}, [entry.queueEntryId, primaryAction, requestStatusTransition]);

	return {
		isDragging: draggedQueueId === entry.queueEntryId,
		priorityBadgeKind,
		statusSubBadgeKind,
		isPendingProfileCompletion:
			!isTerminalStatus &&
			entry.registrationCompleteness === "EMERGENCY_MINIMAL",
		primaryAction,
		secondaryActions,
		showFooter: primaryAction !== null,
		handleDragStart,
		handleDragEnd,
		handleOpenDetail,
		handleOpenEncounter,
		handleSelectTransition,
		handlePrimaryAction,
	};
}
