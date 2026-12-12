import { useMemo } from "react";
import { useQueueDetailContext } from "#/client/features/appointments/contexts/queue/queue-detail.context";
import { buildQueueTimelineView } from "#/client/features/appointments/helpers/queue/queue-time.helper";
import { useQueueBoardData } from "./use-queues";

export function useQueueDetailTimeline() {
	const { selectedEntry } = useQueueDetailContext();
	const { simulatedNowIso } = useQueueBoardData();

	const timeline = useMemo(
		() =>
			selectedEntry
				? buildQueueTimelineView(selectedEntry, simulatedNowIso)
				: null,
		[selectedEntry, simulatedNowIso],
	);

	return {
		timeline,
	};
}
