import type { ChangeEvent } from "react";
import { useCallback, useMemo, useRef } from "react";
import { useQueueBoardContext } from "#/client/features/queue/contexts/queue-board.context";
import { MOCK_QUEUE_VETS } from "#/client/features/queue/hooks/use-queue-data.mock";
import type {
	QueueEntryItem,
	QueueQuickFilterKey,
} from "#/client/features/queue/models/queue.model";
import type { QuickFilterDefinition } from "#/client/shared/hooks/use-quick-filters";
import { useQuickFilters } from "#/client/shared/hooks/use-quick-filters";

const QUEUE_QUICK_FILTER_DEFINITIONS: readonly QuickFilterDefinition<
	QueueQuickFilterKey,
	QueueEntryItem
>[] = [
	{
		key: "EMERGENCY",
		label: "ฉุกเฉิน",
		predicate: (item) =>
			item.priorityLevel === "EMERGENCY" && item.queueStatus !== "CANCELLED",
	},
	{
		key: "URGENT",
		label: "เร่งด่วน",
		predicate: (item) =>
			item.priorityLevel === "URGENT" && item.queueStatus !== "CANCELLED",
	},
	{
		key: "APPOINTMENT",
		label: "มีนัดหมาย",
		predicate: (item) =>
			item.entryType === "APPOINTMENT" && item.queueStatus !== "CANCELLED",
	},
	{
		key: "WALK_IN",
		label: "มาโดยไม่นัด",
		predicate: (item) =>
			item.entryType === "WALK_IN" && item.queueStatus !== "CANCELLED",
	},
	{
		key: "SHOW_CANCELLED",
		label: "แสดงคิวที่ยกเลิก",
		predicate: (item) => item.queueStatus === "CANCELLED",
	},
];

export function useQueueToolbar() {
	const {
		queueEntries,
		filteredQueueEntries,
		searchQuery,
		setSearchQuery,
		vetFilter,
		setVetFilter,
		quickFilters,
		setQuickFilters,
		activeFilterCount,
		hasActiveFilters,
		clearAllFilters,
		resetMockWorkspace,
	} = useQueueBoardContext();

	const searchInputRef = useRef<HTMLInputElement>(null);

	const handleSearchChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setSearchQuery(event.target.value);
		},
		[setSearchQuery],
	);

	const clearSearch = useCallback(() => {
		setSearchQuery("");
		searchInputRef.current?.focus();
	}, [setSearchQuery]);

	const vetFilterItems = useMemo(
		() => [
			{ value: "ALL", label: "สัตวแพทย์ทั้งหมด" },
			{ value: "UNASSIGNED", label: "ยังไม่ระบุหมอ" },
			...MOCK_QUEUE_VETS.map((vet) => ({
				value: String(vet.veterinarianId),
				label: vet.shortName,
			})),
		],
		[],
	);

	const handleVetFilterChange = useCallback(
		(value: string | null) => {
			setVetFilter(value ?? "ALL");
		},
		[setVetFilter],
	);

	const quickFiltersState = useQuickFilters<
		QueueQuickFilterKey,
		QueueEntryItem
	>({
		allItems: queueEntries,
		filteredItems: filteredQueueEntries,
		definitions: QUEUE_QUICK_FILTER_DEFINITIONS,
		quickFilters,
		setQuickFilters,
		activeFilterCount,
		hasActiveFilter: hasActiveFilters,
		clearFilters: clearAllFilters,
	});

	return {
		searchInputRef,
		searchQuery,
		hasSearchQuery: searchQuery.trim().length > 0,
		handleSearchChange,
		clearSearch,
		vetFilter,
		vetFilterItems,
		handleVetFilterChange,
		quickFiltersState,
		resetMockWorkspace,
	};
}
