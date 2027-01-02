import { useMemo } from "react";
import { useQueueFilterContext } from "#/client/features/queues/contexts/queue-filter.context";
import type { QueueSummaryMetrics } from "#/client/features/queues/helpers/queue-status.helper";
import {
	computeQueueSummaryMetrics,
	filterQueueEntries,
} from "#/client/features/queues/helpers/queue-status.helper";
import { useQueueBoardData } from "./use-queues";

export function useQueueSummaryMetrics(): QueueSummaryMetrics {
	const { queueEntries } = useQueueBoardData();
	const { priorityFilter } = useQueueFilterContext();

	return useMemo(() => {
		const filtered = filterQueueEntries(queueEntries, priorityFilter);
		return computeQueueSummaryMetrics(filtered);
	}, [priorityFilter, queueEntries]);
}
