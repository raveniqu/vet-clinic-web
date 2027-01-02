import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import type { QueuePriorityLevelDto } from "#/shared/schemas/queues/queue-enums.schema";

interface QueueFilterContextValue {
	priorityFilter: QueuePriorityLevelDto | "ALL";
	setPriorityFilter: (value: QueuePriorityLevelDto | "ALL") => void;
	activeFilterCount: number;
	hasActiveFilters: boolean;
	resetFilters: () => void;
}

const QueueFilterContext = createContext<QueueFilterContextValue | null>(null);

export function QueueFilterProvider({ children }: { children: ReactNode }) {
	const [priorityFilter, setPriorityFilter] = useState<
		QueuePriorityLevelDto | "ALL"
	>("ALL");

	const resetFilters = useCallback(() => {
		setPriorityFilter("ALL");
	}, []);

	const activeFilterCount = priorityFilter !== "ALL" ? 1 : 0;

	const value = useMemo<QueueFilterContextValue>(
		() => ({
			priorityFilter,
			setPriorityFilter,
			activeFilterCount,
			hasActiveFilters: activeFilterCount > 0,
			resetFilters,
		}),
		[activeFilterCount, priorityFilter, resetFilters],
	);

	return (
		<QueueFilterContext.Provider value={value}>
			{children}
		</QueueFilterContext.Provider>
	);
}

export function useQueueFilterContext() {
	const ctx = useContext(QueueFilterContext);
	if (!ctx) {
		throw new Error(
			"useQueueFilterContext must be used inside QueueFilterProvider",
		);
	}
	return ctx;
}
