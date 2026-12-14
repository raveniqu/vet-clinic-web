import { useCallback, useMemo } from "react";
import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { useQueueSummaryMetrics } from "./use-queue-summary-metrics";

export type QueueSummaryTileTone = "warning" | "info" | "neutral";

export interface QueueSummaryTile {
	readonly id: "WAITING" | "IN_SERVICE" | "ON_HOLD";
	readonly label: string;
	readonly count: number;
	readonly sublabel: string;
	readonly tone: QueueSummaryTileTone;
	readonly isActive: boolean;
	readonly ariaPressed: boolean | undefined;
	readonly ariaLabel: string;
	readonly onSelect: () => void;
}

export function useQueueSummaryBodyFilterGroup() {
	const isMobile = useIsMobile();
	const metrics = useQueueSummaryMetrics();
	const { activeMobileLane, setActiveMobileLane, scrollToKanbanLane } =
		useQueueOverlayContext();

	const selectWaitingLane = useCallback(() => {
		if (isMobile) {
			setActiveMobileLane("WAITING");
			return;
		}
		scrollToKanbanLane("WAITING");
	}, [isMobile, scrollToKanbanLane, setActiveMobileLane]);

	const selectInServiceLane = useCallback(() => {
		if (isMobile) {
			setActiveMobileLane("IN_SERVICE");
			return;
		}
		scrollToKanbanLane("IN_SERVICE");
	}, [isMobile, scrollToKanbanLane, setActiveMobileLane]);

	const selectOnHoldLane = useCallback(() => {
		if (isMobile) {
			setActiveMobileLane("ON_HOLD");
			return;
		}
		scrollToKanbanLane("ON_HOLD");
	}, [isMobile, scrollToKanbanLane, setActiveMobileLane]);

	const laneTiles = useMemo<readonly QueueSummaryTile[]>(() => {
		const isWaitingActive = isMobile && activeMobileLane === "WAITING";
		const isInServiceActive = isMobile && activeMobileLane === "IN_SERVICE";
		const isOnHoldActive = isMobile && activeMobileLane === "ON_HOLD";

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
				id: "ON_HOLD",
				label: "รอผลตรวจ",
				count: metrics.onHoldCount,
				sublabel: "รอผลตรวจ / พักรอ",
				tone: "neutral",
				isActive: isOnHoldActive,
				ariaPressed: isMobile ? isOnHoldActive : undefined,
				ariaLabel: `รอผลตรวจ ${metrics.onHoldCount} คิว แตะเพื่อ${actionVerb}รอผลตรวจ`,
				onSelect: selectOnHoldLane,
			},
		];
	}, [
		activeMobileLane,
		isMobile,
		metrics.inServiceCount,
		metrics.onHoldCount,
		metrics.priorityWaitingCount,
		metrics.waitingCount,
		selectInServiceLane,
		selectOnHoldLane,
		selectWaitingLane,
	]);

	return {
		isMobile,
		groupAriaLabel: isMobile
			? "สลับดูรายการตามสถานะคิว"
			: "เลื่อนไปยังคอลัมน์สถานะคิวบนกระดาน",
		laneTiles,
	};
}
