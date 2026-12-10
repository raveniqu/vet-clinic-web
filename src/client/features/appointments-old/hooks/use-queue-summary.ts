import { useCallback, useMemo } from "react";
import { useQueueBoardContext } from "#/client/features/appointments-old/contexts/queue-board.context";
import { computeQueueSummaryMetrics } from "#/client/features/appointments-old/models/queue.helpers";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export type QueueSummaryTileTone = "warning" | "info" | "neutral";

export interface QueueSummaryTile {
	id: "WAITING" | "IN_SERVICE" | "HOLD_OR_SKIPPED";
	label: string;
	count: number;
	sublabel: string;
	tone: QueueSummaryTileTone;
	isActive: boolean;
	ariaPressed: boolean | undefined;
	ariaLabel: string;
	onSelect: () => void;
}

/**
 * Provides container-responsive pulse metrics and dual-mode lane navigation:
 * switches active mobile tabs on mobile viewports and scrolls the Kanban board
 * horizontally to the target lane on tablet/desktop viewports.
 */
export function useQueueSummary() {
	const isMobile = useIsMobile();
	const {
		queueEntries,
		todayAppointments,
		mobileActiveLane,
		setMobileActiveLane,
		scrollToKanbanLane,
		setIsAppointmentsSheetOpen,
	} = useQueueBoardContext();

	const metrics = useMemo(
		() => computeQueueSummaryMetrics(queueEntries, todayAppointments),
		[queueEntries, todayAppointments],
	);

	const selectWaitingLane = useCallback(() => {
		if (isMobile) {
			setMobileActiveLane("WAITING");
			return;
		}
		scrollToKanbanLane("WAITING");
	}, [isMobile, scrollToKanbanLane, setMobileActiveLane]);

	const selectInServiceLane = useCallback(() => {
		if (isMobile) {
			setMobileActiveLane("IN_SERVICE");
			return;
		}
		scrollToKanbanLane("IN_SERVICE");
	}, [isMobile, scrollToKanbanLane, setMobileActiveLane]);

	const selectHoldLane = useCallback(() => {
		if (isMobile) {
			setMobileActiveLane("HOLD_OR_SKIPPED");
			return;
		}
		scrollToKanbanLane("HOLD_OR_SKIPPED");
	}, [isMobile, scrollToKanbanLane, setMobileActiveLane]);

	const openAppointmentsDrawer = useCallback(() => {
		setIsAppointmentsSheetOpen(true);
	}, [setIsAppointmentsSheetOpen]);

	const laneTiles = useMemo<readonly QueueSummaryTile[]>(() => {
		const isWaitingActive = isMobile && mobileActiveLane === "WAITING";
		const isInServiceActive = isMobile && mobileActiveLane === "IN_SERVICE";
		const isHoldActive = isMobile && mobileActiveLane === "HOLD_OR_SKIPPED";

		const actionVerb = isMobile ? "ดูแท็บ" : "เลื่อนไปคอลัมน์";

		return [
			{
				id: "WAITING",
				label: "รอเรียกคิว",
				count: metrics.waitingCount,
				sublabel:
					metrics.priorityWaitingCount > 0
						? `ด่วน/ฉุกเฉิน ${metrics.priorityWaitingCount}`
						: "คิวปกติทั้งหมด",
				tone: "warning",
				isActive: isWaitingActive,
				ariaPressed: isMobile ? isWaitingActive : undefined,
				ariaLabel: `รอเรียกคิว ${metrics.waitingCount} คิว แตะเพื่อ${actionVerb}รอเรียกคิว`,
				onSelect: selectWaitingLane,
			},
			{
				id: "IN_SERVICE",
				label: "กำลังตรวจ",
				count: metrics.inServiceCount,
				sublabel: "ในห้องตรวจ OPD",
				tone: "info",
				isActive: isInServiceActive,
				ariaPressed: isMobile ? isInServiceActive : undefined,
				ariaLabel: `กำลังตรวจ ${metrics.inServiceCount} คิว แตะเพื่อ${actionVerb}กำลังตรวจ`,
				onSelect: selectInServiceLane,
			},
			{
				id: "HOLD_OR_SKIPPED",
				label: "พัก/ข้าม",
				count: metrics.holdOrSkippedCount,
				sublabel: "รอผล/ข้ามคิว",
				tone: "neutral",
				isActive: isHoldActive,
				ariaPressed: isMobile ? isHoldActive : undefined,
				ariaLabel: `พักหรือข้ามคิว ${metrics.holdOrSkippedCount} คิว แตะเพื่อ${actionVerb}พักหรือข้ามคิว`,
				onSelect: selectHoldLane,
			},
		];
	}, [
		isMobile,
		metrics.waitingCount,
		metrics.priorityWaitingCount,
		metrics.inServiceCount,
		metrics.holdOrSkippedCount,
		mobileActiveLane,
		selectWaitingLane,
		selectInServiceLane,
		selectHoldLane,
	]);

	const appointmentsAriaLabel =
		metrics.pendingAppointmentsCount > 0
			? `นัดหมายวันนี้รอเช็คอิน ${metrics.pendingAppointmentsCount} รายการ แตะเพื่อดูและเช็คอิน`
			: "นัดหมายวันนี้เช็คอินครบแล้ว แตะเพื่อดูรายการทั้งหมด";

	return {
		isMobile,
		activeTotalCount: metrics.activeTotalCount,
		emergencyActiveCount: metrics.emergencyActiveCount,
		urgentActiveCount: metrics.urgentActiveCount,
		waitingCount: metrics.waitingCount,
		inServiceCount: metrics.inServiceCount,
		holdOrSkippedCount: metrics.holdOrSkippedCount,
		pendingAppointmentsCount: metrics.pendingAppointmentsCount,
		laneTiles,
		appointmentsAriaLabel,
		openAppointmentsDrawer,
	};
}
