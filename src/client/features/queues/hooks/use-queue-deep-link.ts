import { useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { useQueueOverlayContext } from "#/client/features/queues/contexts/queue-overlay.context";
import { useQueueBoardData } from "#/client/features/queues/hooks/use-queues";

export function useQueueDeepLink() {
	const { queueId } = useSearch({ from: "/_private/queues/" });
	const navigate = useNavigate({ from: "/queues/" });
	const { queueEntriesById } = useQueueBoardData();
	const { openQueueDetail } = useQueueOverlayContext();

	const handledQueueIdRef = useRef<number | null>(null);

	useEffect(() => {
		if (queueId === undefined) {
			handledQueueIdRef.current = null;
			return;
		}
		if (handledQueueIdRef.current === queueId) {
			return;
		}

		handledQueueIdRef.current = queueId;
		if (queueEntriesById.has(queueId)) {
			openQueueDetail(queueId);
		}

		void navigate({
			search: (prev) => ({
				...prev,
				queueId: undefined,
			}),
			replace: true,
		});
	}, [navigate, openQueueDetail, queueEntriesById, queueId]);
}
