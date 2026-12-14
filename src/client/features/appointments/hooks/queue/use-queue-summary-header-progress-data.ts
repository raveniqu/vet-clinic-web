import { useQueueSummaryMetrics } from "./use-queue-summary-metrics";

export function useQueueSummaryHeaderProgressData() {
	const { activeTotalCount, emergencyActiveCount, urgentActiveCount } =
		useQueueSummaryMetrics();

	return {
		activeTotalCount,
		emergencyActiveCount,
		urgentActiveCount,
		hasUrgencyBadges: emergencyActiveCount > 0 || urgentActiveCount > 0,
	};
}
