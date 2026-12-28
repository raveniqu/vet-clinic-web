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
	const { vetFilterId, priorityFilter } = useQueueFilterContext();

	return useMemo(() => {
		const filtered = filterQueueEntries(
			queueEntries,
			vetFilterId,
			priorityFilter,
		);
		return computeQueueSummaryMetrics(filtered);
	}, [priorityFilter, queueEntries, vetFilterId]);
}
