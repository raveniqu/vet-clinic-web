import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import type { QueueLaneMeta } from "#/client/features/queues/models/queue-board.model";

export type QueueLaneDndScope = "desktop" | "mobile";

interface QueueLaneContextValue {
	lane: QueueLaneMeta;
	dndScope: QueueLaneDndScope;
}

const QueueLaneContext = createContext<QueueLaneContextValue | null>(null);

export function QueueLaneProvider({
	lane,
	dndScope = "desktop",
	children,
}: {
	lane: QueueLaneMeta;
	dndScope?: QueueLaneDndScope;
	children: ReactNode;
}) {
	const value = useMemo<QueueLaneContextValue>(
		() => ({ lane, dndScope }),
		[dndScope, lane],
	);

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
