import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import type { QueueEntryDto } from "#/shared/schemas/queues/queue-responses.schema";

interface QueueCardContextValue {
	entry: QueueEntryDto;
}

const QueueCardContext = createContext<QueueCardContextValue | null>(null);

export function QueueCardProvider({
	entry,
	children,
}: {
	entry: QueueEntryDto;
	children: ReactNode;
}) {
	const value = useMemo<QueueCardContextValue>(() => ({ entry }), [entry]);

	return (
		<QueueCardContext.Provider value={value}>
			{children}
		</QueueCardContext.Provider>
	);
}

export function useQueueCardContext() {
	const ctx = useContext(QueueCardContext);
	if (!ctx) {
		throw new Error(
			"useQueueCardContext must be used inside QueueCardProvider",
		);
	}
	return ctx;
}
