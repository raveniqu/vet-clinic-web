import { useCallback, useMemo } from "react";
import { useQueueFilterContext } from "#/client/features/appointments/contexts/queue/queue-filter.context";
import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import {
	filterQueueEntries,
	groupQueueEntriesByLane,
} from "#/client/features/appointments/helpers/queue/queue-status.helper";
import { QUEUE_LANES } from "#/client/features/appointments/models/queue/queue-board.model";
import { useQueueBoardData } from "./use-queues";

export function useQueueMobileTabs() {
	const { sortedQueueEntries } = useQueueBoardData();
	const { vetFilterId, priorityFilter } = useQueueFilterContext();
	const { activeMobileLane, setActiveMobileLane } = useQueueOverlayContext();

	const lanes = useMemo(() => {
		const grouped = groupQueueEntriesByLane(
			filterQueueEntries(sortedQueueEntries, vetFilterId, priorityFilter),
		);
		return QUEUE_LANES.map((lane) => ({
			...lane,
			count: grouped[lane.id].length,
		}));
	}, [priorityFilter, sortedQueueEntries, vetFilterId]);

	const activeLane = useMemo(
		() =>
			QUEUE_LANES.find((lane) => lane.id === activeMobileLane) ??
			QUEUE_LANES[0],
		[activeMobileLane],
	);

	const handleTabChange = useCallback(
		(value: string) => {
			const matched = QUEUE_LANES.find((lane) => lane.id === value);
			if (matched) {
				setActiveMobileLane(matched.id);
			}
		},
		[setActiveMobileLane],
	);

	return {
		lanes,
		activeMobileLane: activeLane.id,
		activeLane,
		handleTabChange,
	};
}
