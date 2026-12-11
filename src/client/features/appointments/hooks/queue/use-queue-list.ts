import { useMemo } from "react";
import { useQueueBoardContext } from "#/client/features/appointments/contexts/queue/queue-board.context";
import { useQueueCardContext } from "../../contexts/queue/queue-card.context";
import {
	formatElapsedDuration,
	formatThaiTimeLabel,
	getElapsedMinutes,
	getPriorityLabel,
	getQueueStatusLabel,
} from "../../models/queue.helper";

const LONG_WAIT_THRESHOLD_MINUTES = 30;

export function useQueueList() {
	const entry = useQueueCardContext();
	const { simulatedNowIso, getVetDisplayName } = useQueueBoardContext();

	const isLongWait = useMemo(() => {
		if (entry.queueStatus !== "WAITING") {
			return false;
		}
		const elapsedMinutes = getElapsedMinutes(entry.arrivedAt, simulatedNowIso);
		return (
			elapsedMinutes !== null && elapsedMinutes >= LONG_WAIT_THRESHOLD_MINUTES
		);
	}, [entry.arrivedAt, entry.queueStatus, simulatedNowIso]);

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

	return {
		queueNumber: entry.queueNumber,
		priorityLabel: getPriorityLabel(entry.priorityLevel),
		statusLabel: getQueueStatusLabel(entry.queueStatus),
		isAppointment: entry.entryType === "APPOINTMENT",
		isInService: entry.queueStatus === "IN_SERVICE",
		petId: entry.petId,
		petName: entry.petName,
		speciesName: entry.speciesName,
		speciesGroup: entry.speciesGroup,
		visitReason: entry.visitReason,
		hasUnassignedVet: entry.veterinarianId === null,
		vetDisplayName: getVetDisplayName(entry.veterinarianId),
		hasNotes: Boolean(entry.notes?.trim()),
		isLongWait,
		timeSummaryLabel: timeSummary.label,
		timeReferenceIso: timeSummary.iso,
		detailTriggerAriaLabel: `ดูรายละเอียดคิว ${entry.queueNumber} ${entry.petName} (${entry.speciesName})`,
	};
}
