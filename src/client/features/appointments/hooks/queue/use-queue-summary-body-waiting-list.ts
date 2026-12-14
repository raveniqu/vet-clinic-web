import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import { useQueueBoardData } from "./use-queues";

export function useQueueSummaryBodyWaitingList() {
	const { pendingCheckInCount } = useQueueBoardData();
	const { openTodaySheet } = useQueueOverlayContext();

	const appointmentsAriaLabel =
		pendingCheckInCount > 0
			? `นัดหมายวันนี้รอเช็คอิน ${pendingCheckInCount} รายการ แตะเพื่อดูและเช็คอิน`
			: "นัดหมายวันนี้เช็คอินครบแล้ว แตะเพื่อดูรายการทั้งหมด";

	return {
		pendingAppointmentsCount: pendingCheckInCount,
		appointmentsAriaLabel,
		openAppointmentsDrawer: openTodaySheet,
	};
}
