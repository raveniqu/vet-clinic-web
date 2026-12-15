import type { DragEvent } from "react";
import { useCallback, useMemo } from "react";
import { useQueueBoardDndContext } from "#/client/features/appointments/contexts/queue/queue-board-dnd.context";
import { useQueueCardContext } from "#/client/features/appointments/contexts/queue/queue-card.context";
import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import { isSyntheticMockPet } from "#/client/features/appointments/helpers/mock-patient-guard.helper";
import {
	getNextPrimaryAction,
	getPriorityLabel,
	getQueueStatusLabel,
	getQueueTransitionActionLabel,
	getSecondaryTransitions,
} from "#/client/features/appointments/helpers/queue/queue-status.helper";
import {
	formatElapsedDuration,
	formatThaiShortTime,
	getElapsedMinutes,
} from "#/client/features/appointments/helpers/queue/queue-time.helper";
import type { QueueStatusDto } from "#/shared/schemas/queues/queue-enums.schema";
import { useQueueStatusTransition } from "./use-queue-status-transition";
import { useQueueBoardData } from "./use-queues";

export function useQueueKanbanCard() {
	const { entry } = useQueueCardContext();
	const { getVetDisplayName, simulatedNowIso } = useQueueBoardData();
	const { openQueueDetail } = useQueueOverlayContext();
	const { requestTransition } = useQueueStatusTransition();
	const {
		draggedQueueId,
		canDragEntry,
		handleDragStart: startBoardDrag,
		handleDragEnd: endBoardDrag,
	} = useQueueBoardDndContext();

	const draggable = canDragEntry(entry);
	const isDragging = draggedQueueId === entry.queueEntryId;
	const isAppointment = entry.entryType === "APPOINTMENT";
	const isInService = entry.queueStatus === "IN_SERVICE";
	const isPendingProfileCompletion =
		entry.registrationCompleteness === "EMERGENCY_MINIMAL";
	const hasUnassignedVet = entry.veterinarianId === null;
	const vetDisplayName = getVetDisplayName(entry.veterinarianId);
	const hasNotes = Boolean(entry.notes?.trim());

	const statusSubBadgeKind =
		entry.queueStatus === "ON_HOLD"
			? "ON_HOLD"
			: entry.queueStatus === "CANCELLED"
				? "CANCELLED"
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

	const showFooter =
		entry.queueStatus !== "COMPLETED" && entry.queueStatus !== "CANCELLED";

	const timing = useMemo(() => {
		if (entry.queueStatus === "IN_SERVICE" && entry.serviceStartedAt) {
			const elapsed = getElapsedMinutes(
				entry.serviceStartedAt,
				simulatedNowIso,
			);
			return {
				timeReferenceIso: entry.serviceStartedAt,
				timeSummaryLabel: formatElapsedDuration(
					entry.serviceStartedAt,
					simulatedNowIso,
					"ตรวจมา",
				),
				isLongWait: (elapsed ?? 0) >= 45,
			};
		}

		if (
			entry.queueStatus === "COMPLETED" ||
			entry.queueStatus === "CANCELLED"
		) {
			const refIso = entry.completedAt ?? entry.arrivedAt;
			const prefix = entry.queueStatus === "CANCELLED" ? "ยกเลิก" : "เสร็จ";
			return {
				timeReferenceIso: refIso,
				timeSummaryLabel: `${prefix} ${formatThaiShortTime(refIso)} น.`,
				isLongWait: false,
			};
		}

		const elapsed = getElapsedMinutes(entry.arrivedAt, simulatedNowIso);
		return {
			timeReferenceIso: entry.arrivedAt,
			timeSummaryLabel: formatElapsedDuration(
				entry.arrivedAt,
				simulatedNowIso,
				"รอแล้ว",
			),
			isLongWait: (elapsed ?? 0) >= 30,
		};
	}, [
		entry.arrivedAt,
		entry.completedAt,
		entry.queueStatus,
		entry.serviceStartedAt,
		simulatedNowIso,
	]);

	const handleDragStart = useCallback(
		(event: DragEvent<HTMLDivElement>) => {
			if (!draggable) {
				event.preventDefault();
				return;
			}
			event.dataTransfer.effectAllowed = "move";
			event.dataTransfer.setData("text/plain", String(entry.queueEntryId));
			startBoardDrag(entry.queueEntryId);
		},
		[draggable, entry.queueEntryId, startBoardDrag],
	);

	const handleDragEnd = useCallback(() => {
		endBoardDrag();
	}, [endBoardDrag]);

	const handleOpenDetail = useCallback(() => {
		openQueueDetail(entry.queueEntryId);
	}, [entry.queueEntryId, openQueueDetail]);

	const handleOpenOpd = useCallback(() => {
		if (entry.queueStatus === "IN_SERVICE") {
			openQueueDetail(entry.queueEntryId);
			return;
		}
		void requestTransition(entry, "IN_SERVICE");
	}, [entry, openQueueDetail, requestTransition]);

	const handlePrimaryAction = useCallback(() => {
		if (!primaryAction) return;
		void requestTransition(entry, primaryAction.targetStatus);
	}, [entry, primaryAction, requestTransition]);

	const handleSelectTransition = useCallback(
		(status: QueueStatusDto) => {
			void requestTransition(entry, status);
		},
		[entry, requestTransition],
	);

	return {
		queueNumber: entry.queueNumber,
		petId: entry.petId,
		hasKnownPetProfile:
			entry.petId > 0 &&
			!isSyntheticMockPet({ petId: entry.petId, petCode: entry.petCode }),
		petName: entry.petName,
		speciesName: entry.speciesName,
		speciesGroup: entry.speciesGroup,
		visitReason: entry.visitReason,
		priorityBadgeKind: entry.priorityLevel,
		priorityLabel: getPriorityLabel(entry.priorityLevel),
		statusSubBadgeKind,
		statusLabel: getQueueStatusLabel(entry.queueStatus),
		isAppointment,
		isInService,
		isPendingProfileCompletion,
		hasUnassignedVet,
		vetDisplayName,
		hasNotes,
		detailTriggerAriaLabel: `เปิดรายละเอียดคิว ${entry.queueNumber} ${entry.petName}`,
		primaryAction,
		secondaryActions,
		showFooter,
		draggable,
		isDragging,
		timeReferenceIso: timing.timeReferenceIso,
		timeSummaryLabel: timing.timeSummaryLabel,
		isLongWait: timing.isLongWait,
		handleDragStart,
		handleDragEnd,
		handleOpenDetail,
		handleOpenOpd,
		handlePrimaryAction,
		handleSelectTransition,
	};
}
