import { useCallback, useMemo } from "react";
import { useQueueBoardContext } from "#/client/features/queue/contexts/queue-board.context";
import { computeQueueSummaryMetrics } from "#/client/features/queue/models/queue.helpers";

export function useQueueSummary() {
	const { queueEntries, todayAppointments, setIsAppointmentsSheetOpen } =
		useQueueBoardContext();

	const metrics = useMemo(
		() => computeQueueSummaryMetrics(queueEntries, todayAppointments),
		[queueEntries, todayAppointments],
	);

	const openAppointmentsDrawer = useCallback(() => {
		setIsAppointmentsSheetOpen(true);
	}, [setIsAppointmentsSheetOpen]);

	return {
		waitingCount: metrics.waitingCount,
		priorityWaitingCount: metrics.priorityWaitingCount,
		activeCareCount: metrics.activeCareCount,
		calledCount: metrics.calledCount,
		inServiceCount: metrics.inServiceCount,
		holdOrSkippedCount: metrics.holdOrSkippedCount,
		pendingAppointmentsCount: metrics.pendingAppointmentsCount,
		openAppointmentsDrawer,
	};
}
