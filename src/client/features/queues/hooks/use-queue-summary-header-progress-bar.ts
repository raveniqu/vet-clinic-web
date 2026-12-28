import { useMemo } from "react";
import { useQueueSummaryMetrics } from "./use-queue-summary-metrics";

export interface QueueSummaryProgressSegment {
	readonly key: "waiting" | "in-service" | "on-hold";
	readonly count: number;
	readonly barClassName: string;
}

export function useQueueSummaryHeaderProgressBar() {
	const { activeTotalCount, waitingCount, inServiceCount, onHoldCount } =
		useQueueSummaryMetrics();

	const proportionSegments = useMemo<readonly QueueSummaryProgressSegment[]>(
		() =>
			[
				{
					key: "waiting" as const,
					count: waitingCount,
					barClassName: "bg-warning",
				},
				{
					key: "in-service" as const,
					count: inServiceCount,
					barClassName: "bg-info",
				},
				{
					key: "on-hold" as const,
					count: onHoldCount,
					barClassName: "bg-muted-foreground/50",
				},
			].filter((segment) => segment.count > 0),
		[inServiceCount, onHoldCount, waitingCount],
	);

	return {
		activeTotalCount,
		proportionSegments,
	};
}
