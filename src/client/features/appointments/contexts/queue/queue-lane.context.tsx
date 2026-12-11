import { createContext, useContext } from "react";
import type { QueueLaneId } from "../../models/queue.model";

const QueueLaneContext = createContext<QueueLaneId | null>(null);

export function QueueLaneProvider({
	laneId,
	children,
}: {
	laneId: QueueLaneId;
	children: React.ReactNode;
}) {
	return (
		<QueueLaneContext.Provider value={laneId}>
			{children}
		</QueueLaneContext.Provider>
	);
}

export function useQueueLaneContext(): QueueLaneId {
	const laneId = useContext(QueueLaneContext);
	if (!laneId) {
		throw new Error(
			"useQueueLaneContext must be used inside <QueueLaneProvider />",
		);
	}
	return laneId;
}
