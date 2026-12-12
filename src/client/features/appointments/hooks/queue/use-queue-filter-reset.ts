import { useMemo } from "react";
import { useQueueFilterContext } from "#/client/features/appointments/contexts/queue/queue-filter.context";
import { filterQueueEntries } from "#/client/features/appointments/helpers/queue/queue-status.helper";
import { useQueueBoardData } from "./use-queues";

export function useQueueFilterReset() {
	const { sortedQueueEntries } = useQueueBoardData();
	const { vetFilterId, priorityFilter, hasActiveFilters, resetFilters } =
		useQueueFilterContext();

	const visibleCount = useMemo(
		() =>
			filterQueueEntries(sortedQueueEntries, vetFilterId, priorityFilter)
				.length,
		[priorityFilter, sortedQueueEntries, vetFilterId],
	);

	return {
		hasActiveFilters,
		resetFilters,
		visibleCount,
		totalCount: sortedQueueEntries.length,
	};
}
