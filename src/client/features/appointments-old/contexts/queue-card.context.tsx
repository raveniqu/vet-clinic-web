import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type { QueueEntryItem } from "#/client/features/appointments-old/models/queue.model";

const QueueCardContext = createContext<QueueEntryItem | null>(null);

export function QueueCardProvider({
	entry,
	children,
}: {
	entry: QueueEntryItem;
	children: ReactNode;
}) {
	return (
		<QueueCardContext.Provider value={entry}>
			{children}
		</QueueCardContext.Provider>
	);
}

export function useQueueCardContext(): QueueEntryItem {
	const entry = useContext(QueueCardContext);
	if (!entry) {
		throw new Error(
			"useQueueCardContext must be used inside <QueueCardProvider>",
		);
	}
	return entry;
}
