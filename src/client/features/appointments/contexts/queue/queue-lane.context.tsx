import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import type { QueueLaneMeta } from "#/client/features/appointments/models/queue/queue-board.model";

interface QueueLaneContextValue {
	lane: QueueLaneMeta;
}

const QueueLaneContext = createContext<QueueLaneContextValue | null>(null);

export function QueueLaneProvider({
	lane,
	children,
}: {
	lane: QueueLaneMeta;
	children: ReactNode;
}) {
	const value = useMemo<QueueLaneContextValue>(() => ({ lane }), [lane]);

	return (
		<QueueLaneContext.Provider value={value}>
			{children}
		</QueueLaneContext.Provider>
	);
}

export function useQueueLaneContext() {
	const ctx = useContext(QueueLaneContext);
	if (!ctx) {
		throw new Error(
			"useQueueLaneContext must be used inside QueueLaneProvider",
		);
	}
	return ctx;
}
