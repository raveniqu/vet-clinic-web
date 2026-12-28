import { useCallback, useMemo } from "react";
import { useQueueCardContext } from "#/client/features/queues/contexts/queue-card.context";
import { useQueueOverlayContext } from "#/client/features/queues/contexts/queue-overlay.context";
import {
	getNextPrimaryAction,
	getPriorityLabel,
	getQueueStatusLabel,
	getQueueTransitionActionLabel,
	getSecondaryTransitions,
} from "#/client/features/queues/helpers/queue-status.helper";
import {
	formatElapsedDuration,
	getElapsedMinutes,
} from "#/client/features/queues/helpers/queue-time.helper";
import { formatThaiShortTime } from "#/client/shared/helpers/bangkok-time.helper";
import { isSyntheticMockPet } from "#/client/shared/helpers/mock-patient-guard.helper";
import type { QueueStatusDto } from "#/shared/schemas/queues/queue-enums.schema";
import { useOpenQueueOpd } from "./use-open-queue-opd";
import { useQueueStatusTransition } from "./use-queue-status-transition";
import { useQueueBoardData } from "./use-queues";

export function useQueueKanbanCard() {
	const {
		entry,
		draggable,
		isDragging,
		setNodeRef,
		setActivatorNodeRef,
		dragHandleAttributes,
		dragHandleListeners,
	} = useQueueCardContext();
	const { getVetDisplayName, simulatedNowIso } = useQueueBoardData();
	const { openQueueDetail } = useQueueOverlayContext();
	const { requestTransition } = useQueueStatusTransition();
	const { openOpd, isOpeningOpd } = useOpenQueueOpd();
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

	const handleOpenDetail = useCallback(() => {
		openQueueDetail(entry.queueEntryId);
	}, [entry.queueEntryId, openQueueDetail]);

	const handleOpenOpd = useCallback(() => {
		void openOpd(entry);
	}, [entry, openOpd]);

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
		hasLinkedEncounter: entry.linkedEncounter !== null,
		isOpeningOpd,
		openOpdAriaLabel: `เปิดเวชระเบียนคิว ${entry.queueNumber} ${entry.petName}`,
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
		setNodeRef,
		setActivatorNodeRef,
		dragHandleAttributes,
		dragHandleListeners,
		dragHandleAriaLabel: `ลากย้ายคิว ${entry.queueNumber} ${entry.petName}`,
		timeReferenceIso: timing.timeReferenceIso,
		timeSummaryLabel: timing.timeSummaryLabel,
		isLongWait: timing.isLongWait,
		handleOpenDetail,
		handleOpenOpd,
		handlePrimaryAction,
		handleSelectTransition,
	};
}
