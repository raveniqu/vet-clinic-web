import type { DragEvent } from "react";
import { useCallback, useMemo } from "react";
import { useQueueBoardContext } from "#/client/features/queue/contexts/queue-board.context";
import { useQueueCardContext } from "#/client/features/queue/contexts/queue-card.context";
import {
	formatElapsedDuration,
	formatThaiTimeLabel,
	getEntryTypeLabel,
	getNextPrimaryAction,
	getPriorityLabel,
	getQueueStatusLabel,
	getSecondaryTransitions,
} from "#/client/features/queue/models/queue.helpers";
import type { QueueStatus } from "#/client/features/queue/models/queue.model";
import { toast } from "#/client/shared/shadcn/components/ui/toast";

export function useQueueCard() {
	const entry = useQueueCardContext();
	const {
		simulatedNowIso,
		draggedQueueId,
		setDraggedQueueId,
		setDragOverLaneId,
		requestStatusTransition,
		requestCancelQueue,
		openDetailSheet,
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
				label: getQueueStatusLabel(status),
				isDestructive: status === "CANCELLED",
			})),
		[entry.queueStatus],
	);

	const timeSummaryLabel = useMemo(() => {
		if (entry.queueStatus === "IN_SERVICE" && entry.serviceStartedAt) {
			return formatElapsedDuration(
				entry.serviceStartedAt,
				simulatedNowIso,
				"ตรวจมา",
			);
		}
		if (entry.queueStatus === "COMPLETED" && entry.completedAt) {
			return `เสร็จ ${formatThaiTimeLabel(entry.completedAt)}`;
		}
		if (entry.queueStatus === "CANCELLED") {
			return `มาถึง ${formatThaiTimeLabel(entry.arrivedAt)}`;
		}
		return formatElapsedDuration(entry.arrivedAt, simulatedNowIso, "รอ");
	}, [
		entry.arrivedAt,
		entry.completedAt,
		entry.queueStatus,
		entry.serviceStartedAt,
		simulatedNowIso,
	]);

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
		toast.add({
			title: `ส่งต่อ ${entry.queueNumber} · ${entry.petName} เข้าห้องตรวจ OPD`,
			description:
				"โมดูลเวชระเบียน (Domain 03 /encounters) กำลังอยู่ระหว่างพัฒนา — ขณะนี้จำลองสถานะคิวกำลังตรวจเรียบร้อย",
			type: "info",
		});
	}, [entry.petName, entry.queueNumber]);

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
		queueEntryId: entry.queueEntryId,
		queueNumber: entry.queueNumber,
		entryType: entry.entryType,
		entryTypeLabel: getEntryTypeLabel(entry.entryType),
		appointmentNumber: entry.appointmentNumber,
		priorityLevel: entry.priorityLevel,
		priorityLabel: getPriorityLabel(entry.priorityLevel),
		queueStatus: entry.queueStatus,
		statusLabel: getQueueStatusLabel(entry.queueStatus),
		petId: entry.petId,
		hasKnownPetProfile: entry.petId !== null,
		petName: entry.petName,
		speciesName: entry.speciesName,
		speciesGroup: entry.speciesGroup,
		ownerName: entry.ownerName,
		visitReason: entry.visitReason,
		vetDisplayName: getVetDisplayName(entry.veterinarianId),
		hasUnassignedVet: entry.veterinarianId === null,
		arrivedTimeLabel: formatThaiTimeLabel(entry.arrivedAt),
		timeSummaryLabel,
		primaryAction,
		secondaryActions,
		isDragging: draggedQueueId === entry.queueEntryId,
		handlePrimaryAction,
		handleSelectTransition,
		handleOpenDetail,
		handleOpenEncounterMock,
		handleDragStart,
		handleDragEnd,
	};
}
