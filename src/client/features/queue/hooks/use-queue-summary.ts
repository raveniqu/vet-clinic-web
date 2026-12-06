import { useCallback, useMemo, useRef } from "react";
import { useQueueBoardContext } from "#/client/features/queue/contexts/queue-board.context";
import { computeQueueSummaryMetrics } from "#/client/features/queue/models/queue.helpers";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export type QueueSummaryTileTone = "warning" | "info" | "neutral";

export interface QueueSummaryTile {
	id: "WAITING" | "ACTIVE_CARE" | "HOLD_OR_SKIPPED";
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

	const lastFocusedCareLaneRef = useRef<"CALLED" | "IN_SERVICE" | null>(null);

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

	const selectActiveCareLane = useCallback(() => {
		if (isMobile) {
			if (mobileActiveLane === "CALLED" && metrics.inServiceCount > 0) {
				setMobileActiveLane("IN_SERVICE");
				return;
			}
			if (mobileActiveLane === "IN_SERVICE" && metrics.calledCount > 0) {
				setMobileActiveLane("CALLED");
				return;
			}
			setMobileActiveLane(metrics.calledCount > 0 ? "CALLED" : "IN_SERVICE");
			return;
		}

		let targetLane: "CALLED" | "IN_SERVICE";
		if (metrics.calledCount > 0 && metrics.inServiceCount > 0) {
			targetLane =
				lastFocusedCareLaneRef.current === "CALLED" ? "IN_SERVICE" : "CALLED";
		} else {
			targetLane = metrics.calledCount > 0 ? "CALLED" : "IN_SERVICE";
		}
		lastFocusedCareLaneRef.current = targetLane;
		scrollToKanbanLane(targetLane);
	}, [
		isMobile,
		metrics.calledCount,
		metrics.inServiceCount,
		mobileActiveLane,
		scrollToKanbanLane,
		setMobileActiveLane,
	]);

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
		const isActiveCareActive =
			isMobile &&
			(mobileActiveLane === "CALLED" || mobileActiveLane === "IN_SERVICE");
		const isHoldActive = isMobile && mobileActiveLane === "HOLD_OR_SKIPPED";

		const actionVerb = isMobile ? "ดูแท็บ" : "เลื่อนไปคอลัมน์";

		return [
			{
				id: "WAITING",
				label: "รอเรียก",
				count: metrics.waitingCount,
				sublabel:
					metrics.priorityWaitingCount > 0
						? `ด่วน/ฉุกเฉิน ${metrics.priorityWaitingCount}`
						: "คิวปกติทั้งหมด",
				tone: "warning",
				isActive: isWaitingActive,
				ariaPressed: isMobile ? isWaitingActive : undefined,
				ariaLabel: `รอเรียก ${metrics.waitingCount} คิว แตะเพื่อ${actionVerb}รอเรียกคิว`,
				onSelect: selectWaitingLane,
			},
			{
				id: "ACTIVE_CARE",
				label: "เรียก/ตรวจ",
				count: metrics.activeCareCount,
				sublabel: `เรียก ${metrics.calledCount} · ตรวจ ${metrics.inServiceCount}`,
				tone: "info",
				isActive: isActiveCareActive,
				ariaPressed: isMobile ? isActiveCareActive : undefined,
				ariaLabel: `กำลังเรียกและตรวจ ${metrics.activeCareCount} คิว แตะเพื่อ${actionVerb}กำลังเรียกหรือกำลังตรวจ`,
				onSelect: selectActiveCareLane,
			},
			{
				id: "HOLD_OR_SKIPPED",
				label: "พัก/ข้าม",
				count: metrics.holdOrSkippedCount,
				sublabel: "รอผล/เรียกซ้ำ",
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
		metrics.activeCareCount,
		metrics.calledCount,
		metrics.inServiceCount,
		metrics.holdOrSkippedCount,
		mobileActiveLane,
		selectWaitingLane,
		selectActiveCareLane,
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
		activeCareCount: metrics.activeCareCount,
		holdOrSkippedCount: metrics.holdOrSkippedCount,
		pendingAppointmentsCount: metrics.pendingAppointmentsCount,
		laneTiles,
		appointmentsAriaLabel,
		openAppointmentsDrawer,
	};
}
