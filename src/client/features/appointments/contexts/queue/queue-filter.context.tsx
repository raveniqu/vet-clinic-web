import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import type { QueuePriorityLevelDto } from "#/shared/schemas/queues/queue-enums.schema";
import { useAppointmentsHeaderContext } from "../appointments-header.context";

interface QueueFilterContextValue {
	priorityFilter: QueuePriorityLevelDto | "ALL";
	setPriorityFilter: (value: QueuePriorityLevelDto | "ALL") => void;
	vetFilterId: number | "ALL";
	setVetFilterId: (value: number | "ALL") => void;
	activeFilterCount: number;
	hasActiveFilters: boolean;
	resetFilters: () => void;
}

const QueueFilterContext = createContext<QueueFilterContextValue | null>(null);

export function QueueFilterProvider({ children }: { children: ReactNode }) {
	const { selectedMode } = useAppointmentsHeaderContext();

	const [priorityFilter, setPriorityFilter] = useState<
		QueuePriorityLevelDto | "ALL"
	>("ALL");
	const [vetFilterId, setVetFilterId] = useState<number | "ALL">("ALL");

	const resetFilters = useCallback(() => {
		setPriorityFilter("ALL");
		setVetFilterId("ALL");
	}, []);

	useEffect(() => {
		if (selectedMode === "queue") return;
		setPriorityFilter("ALL");
		setVetFilterId("ALL");
	}, [selectedMode]);

	const activeFilterCount =
		(priorityFilter !== "ALL" ? 1 : 0) + (vetFilterId !== "ALL" ? 1 : 0);

	const value = useMemo<QueueFilterContextValue>(
		() => ({
			priorityFilter,
			setPriorityFilter,
			vetFilterId,
			setVetFilterId,
			activeFilterCount,
			hasActiveFilters: activeFilterCount > 0,
			resetFilters,
		}),
		[activeFilterCount, priorityFilter, resetFilters, vetFilterId],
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
