import { useCallback, useMemo } from "react";
import { useQueueBoardContext } from "#/client/features/queue/contexts/queue-board.context";

export function useQueueSummary() {
	const { queueEntries, todayAppointments, setIsAppointmentsSheetOpen } =
		useQueueBoardContext();

	const metrics = useMemo(() => {
		let waitingCount = 0;
		let priorityWaitingCount = 0;
		let activeCareCount = 0;
		let calledCount = 0;
		let inServiceCount = 0;
		let holdOrSkippedCount = 0;

		for (const entry of queueEntries) {
			if (entry.queueStatus === "WAITING") {
				waitingCount += 1;
				if (entry.priorityLevel !== "NORMAL") {
					priorityWaitingCount += 1;
				}
			} else if (entry.queueStatus === "CALLED") {
				calledCount += 1;
				activeCareCount += 1;
			} else if (entry.queueStatus === "IN_SERVICE") {
				inServiceCount += 1;
				activeCareCount += 1;
			} else if (
				entry.queueStatus === "ON_HOLD" ||
				entry.queueStatus === "SKIPPED"
			) {
				holdOrSkippedCount += 1;
			}
		}

		const pendingAppointmentsCount = todayAppointments.filter(
			(item) =>
				item.bookingStatus === "PENDING_CONFIRMATION" ||
				item.bookingStatus === "CONFIRMED",
		).length;

		return {
			waitingCount,
			priorityWaitingCount,
			activeCareCount,
			calledCount,
			inServiceCount,
			holdOrSkippedCount,
			pendingAppointmentsCount,
		};
	}, [queueEntries, todayAppointments]);

	const openAppointmentsDrawer = useCallback(() => {
		setIsAppointmentsSheetOpen(true);
	}, [setIsAppointmentsSheetOpen]);

	return {
		...metrics,
		openAppointmentsDrawer,
	};
}
