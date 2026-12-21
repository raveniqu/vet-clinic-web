import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getQueueBoardQuery } from "#/client/caches/queues/queries/get-queue-board.query";
import { useEncountersOverlayContext } from "../contexts/encounters-overlay.context";
import { useEncountersScreen } from "./use-encounters-screen";

export function useEncounterReceiveQueueTrigger() {
	const { isMobile, permissions } = useEncountersScreen();
	const { openReceiveFromQueue } = useEncountersOverlayContext();
	const queueQuery = useQuery({
		...getQueueBoardQuery(),
		enabled: permissions.canReceiveFromQueue,
	});

	const waitingCount = useMemo(
		() =>
			(queueQuery.data?.queueEntries ?? []).filter(
				(entry) => entry.queueStatus === "WAITING",
			).length,
		[queueQuery.data?.queueEntries],
	);

	return {
		isVisible: permissions.canReceiveFromQueue,
		isMobile,
		waitingCount,
		onTrigger: openReceiveFromQueue,
	};
}
