import { createContext, useContext } from "react";
import type { QueueEntryItem } from "../../models/queue.model";

const QueueCardContext = createContext<QueueEntryItem | null>(null);

export function QueueCardProvider({
	entry,
	children,
}: {
	entry: QueueEntryItem;
	children: React.ReactNode;
}) {
	return (
		<QueueCardContext.Provider value={entry}>
			{children}
		</QueueCardContext.Provider>
	);
}

export function useQueueCardContext(): QueueEntryItem {
	const context = useContext(QueueCardContext);
	if (!context) {
		throw new Error(
			"useQueueCardContext must be used inside <QueueCardProvider />",
		);
	}
	return context;
}
