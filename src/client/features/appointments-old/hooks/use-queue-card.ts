import type { DragEvent } from "react";
import { useCallback, useMemo } from "react";
import { useQueueBoardContext } from "#/client/features/appointments-old/contexts/queue-board.context";
import { useQueueCardContext } from "#/client/features/appointments-old/contexts/queue-card.context";
import {
	formatElapsedDuration,
	formatThaiTimeLabel,
	getElapsedMinutes,
	getNextPrimaryAction,
	getPriorityLabel,
	getQueueStatusLabel,
	getQueueTransitionActionLabel,
	getSecondaryTransitions,
} from "#/client/features/appointments-old/models/queue.helpers";
import type { QueueStatus } from "#/client/features/appointments-old/models/queue.model";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

const LONG_WAIT_THRESHOLD_MINUTES = 30;

export type QueueCardTone = "emergency" | "urgent" | "muted" | "default";
export type QueuePriorityBadgeKind = "EMERGENCY" | "URGENT" | null;
export type QueueStatusSubBadgeKind =
	| "ON_HOLD"
	| "SKIPPED"
	| "CANCELLED"
	| null;

export function useQueueCard() {
	const isMobile = useIsMobile();
	const entry = useQueueCardContext();
	const {
		simulatedNowIso,
		draggedQueueId,
		setDraggedQueueId,
		setDragOverLaneId,
		requestStatusTransition,
		requestCancelQueue,
		openDetailSheet,
		openEncounterWorkspace,
		getVetDisplayName,
	} = useQueueBoardContext();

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

	const isTerminalStatus =
		entry.queueStatus === "COMPLETED" || entry.queueStatus === "CANCELLED";

	const cardTone: QueueCardTone = useMemo(() => {
		if (isTerminalStatus) return "muted";
		if (entry.priorityLevel === "EMERGENCY") return "emergency";
		if (entry.priorityLevel === "URGENT") return "urgent";
		return "default";
	}, [entry.priorityLevel, isTerminalStatus]);

	const priorityBadgeKind: QueuePriorityBadgeKind =
		!isTerminalStatus &&
		(entry.priorityLevel === "EMERGENCY" || entry.priorityLevel === "URGENT")
			? entry.priorityLevel
			: null;

	const statusSubBadgeKind: QueueStatusSubBadgeKind =
		entry.queueStatus === "ON_HOLD" ||
		entry.queueStatus === "SKIPPED" ||
		entry.queueStatus === "CANCELLED"
			? entry.queueStatus
			: null;

	const timeSummary = useMemo(() => {
		if (entry.queueStatus === "IN_SERVICE" && entry.serviceStartedAt) {
			return {
				label: formatElapsedDuration(
					entry.serviceStartedAt,
					simulatedNowIso,
					"ตรวจมา",
				),
				iso: entry.serviceStartedAt,
			};
		}
		if (entry.queueStatus === "COMPLETED" && entry.completedAt) {
			return {
				label: `เสร็จ ${formatThaiTimeLabel(entry.completedAt)}`,
				iso: entry.completedAt,
			};
		}
		if (entry.queueStatus === "CANCELLED") {
			return {
				label: `มาถึง ${formatThaiTimeLabel(entry.arrivedAt)}`,
				iso: entry.arrivedAt,
			};
		}
		return {
			label: formatElapsedDuration(entry.arrivedAt, simulatedNowIso, "รอ"),
			iso: entry.arrivedAt,
		};
	}, [
		entry.arrivedAt,
		entry.completedAt,
		entry.queueStatus,
		entry.serviceStartedAt,
		simulatedNowIso,
	]);

	const isLongWait = useMemo(() => {
		if (entry.queueStatus !== "WAITING") {
			return false;
		}
		const elapsedMinutes = getElapsedMinutes(entry.arrivedAt, simulatedNowIso);
		return (
			elapsedMinutes !== null && elapsedMinutes >= LONG_WAIT_THRESHOLD_MINUTES
		);
	}, [entry.arrivedAt, entry.queueStatus, simulatedNowIso]);

	const handlePrimaryAction = useCallback(() => {
		if (!primaryAction) return;
		requestStatusTransition(entry.queueEntryId, primaryAction.targetStatus);
	}, [entry.queueEntryId, primaryAction, requestStatusTransition]);

	const handleSelectTransition = useCallback(
		(targetStatus: QueueStatus) => {
			if (targetStatus === "CANCELLED") {
				requestCancelQueue(entry.queueEntryId);
				return;
			}
			requestStatusTransition(entry.queueEntryId, targetStatus);
		},
		[entry.queueEntryId, requestCancelQueue, requestStatusTransition],
	);

	const handleOpenDetail = useCallback(() => {
		openDetailSheet(entry.queueEntryId);
	}, [entry.queueEntryId, openDetailSheet]);

	const handleOpenEncounterMock = useCallback(() => {
		void openEncounterWorkspace(entry.queueEntryId);
	}, [entry.queueEntryId, openEncounterWorkspace]);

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

	return {
		isMobile,
		queueNumber: entry.queueNumber,
		cardTone,
		priorityBadgeKind,
		priorityLabel: getPriorityLabel(entry.priorityLevel),
		statusSubBadgeKind,
		statusLabel: getQueueStatusLabel(entry.queueStatus),
		isAppointment: entry.entryType === "APPOINTMENT",
		isInService: entry.queueStatus === "IN_SERVICE",
		petId: entry.petId,
		hasKnownPetProfile: true,
		isPendingProfileCompletion:
			!isTerminalStatus &&
			entry.registrationCompleteness === "EMERGENCY_MINIMAL",
		petName: entry.petName,
		speciesName: entry.speciesName,
		speciesGroup: entry.speciesGroup,
		ownerName: entry.ownerName,
		visitReason: entry.visitReason,
		vetDisplayName: getVetDisplayName(entry.veterinarianId),
		hasUnassignedVet: entry.veterinarianId === null,
		hasNotes: Boolean(entry.notes?.trim()),
		timeSummaryLabel: timeSummary.label,
		timeReferenceIso: timeSummary.iso,
		isLongWait,
		primaryAction,
		secondaryActions,
		showFooter: primaryAction !== null,
		isDragging: draggedQueueId === entry.queueEntryId,
		detailTriggerAriaLabel: `ดูรายละเอียดคิว ${entry.queueNumber} ${entry.petName} (${entry.speciesName})`,
		menuTriggerAriaLabel: `เมนูจัดการคิว ${entry.queueNumber}`,
		handlePrimaryAction,
		handleSelectTransition,
		handleOpenDetail,
		handleOpenEncounterMock,
		handleDragStart,
		handleDragEnd,
	};
}
