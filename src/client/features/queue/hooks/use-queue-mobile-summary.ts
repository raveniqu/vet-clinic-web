import { useCallback, useMemo } from "react";
import { useQueueBoardContext } from "#/client/features/queue/contexts/queue-board.context";
import { computeQueueSummaryMetrics } from "#/client/features/queue/models/queue.helpers";

export type QueueMobileSummaryTone = "warning" | "info" | "neutral";

export interface QueueMobileSummaryTile {
	id: "WAITING" | "ACTIVE_CARE" | "HOLD_OR_SKIPPED";
	label: string;
	count: number;
	sublabel: string;
	tone: QueueMobileSummaryTone;
	isActive: boolean;
	ariaLabel: string;
	onSelect: () => void;
}

/**
 * Provides pulse metrics, proportion segments, and interactive lane-jump
 * handlers for the mobile Unified Pulse Summary card.
 */
export function useQueueMobileSummary() {
	const {
		queueEntries,
		todayAppointments,
		mobileActiveLane,
		setMobileActiveLane,
		setIsAppointmentsSheetOpen,
	} = useQueueBoardContext();

	const metrics = useMemo(
		() => computeQueueSummaryMetrics(queueEntries, todayAppointments),
		[queueEntries, todayAppointments],
	);

	const selectWaitingLane = useCallback(() => {
		setMobileActiveLane("WAITING");
	}, [setMobileActiveLane]);

	const selectActiveCareLane = useCallback(() => {
		// Prioritize CALLED queues first so reception/vets don't miss waiting calls,
		// and allow tapping again to toggle between CALLED and IN_SERVICE when both exist.
		if (mobileActiveLane === "CALLED" && metrics.inServiceCount > 0) {
			setMobileActiveLane("IN_SERVICE");
			return;
		}
		if (mobileActiveLane === "IN_SERVICE" && metrics.calledCount > 0) {
			setMobileActiveLane("CALLED");
			return;
		}
		setMobileActiveLane(metrics.calledCount > 0 ? "CALLED" : "IN_SERVICE");
	}, [
		metrics.calledCount,
		metrics.inServiceCount,
		mobileActiveLane,
		setMobileActiveLane,
	]);

	const selectHoldLane = useCallback(() => {
		setMobileActiveLane("HOLD_OR_SKIPPED");
	}, [setMobileActiveLane]);

	const openAppointmentsDrawer = useCallback(() => {
		setIsAppointmentsSheetOpen(true);
	}, [setIsAppointmentsSheetOpen]);

	const laneTiles = useMemo<readonly QueueMobileSummaryTile[]>(() => {
		const isWaitingActive = mobileActiveLane === "WAITING";
		const isActiveCareActive =
			mobileActiveLane === "CALLED" || mobileActiveLane === "IN_SERVICE";
		const isHoldActive = mobileActiveLane === "HOLD_OR_SKIPPED";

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
				ariaLabel: `รอเรียก ${metrics.waitingCount} คิว แตะเพื่อดูคิวรอเรียก`,
				onSelect: selectWaitingLane,
			},
			{
				id: "ACTIVE_CARE",
				label: "เรียก/ตรวจ",
				count: metrics.activeCareCount,
				sublabel: `เรียก ${metrics.calledCount} · ตรวจ ${metrics.inServiceCount}`,
				tone: "info",
				isActive: isActiveCareActive,
				ariaLabel: `กำลังเรียกและตรวจ ${metrics.activeCareCount} คิว แตะเพื่อดูคิว`,
				onSelect: selectActiveCareLane,
			},
			{
				id: "HOLD_OR_SKIPPED",
				label: "พัก/ข้าม",
				count: metrics.holdOrSkippedCount,
				sublabel: "รอผล/เรียกซ้ำ",
				tone: "neutral",
				isActive: isHoldActive,
				ariaLabel: `พักหรือข้ามคิว ${metrics.holdOrSkippedCount} คิว แตะเพื่อดูคิว`,
				onSelect: selectHoldLane,
			},
		];
	}, [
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
