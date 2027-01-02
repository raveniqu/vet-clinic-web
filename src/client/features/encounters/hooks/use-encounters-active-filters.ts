import { useMemo } from "react";
import {
	ENCOUNTER_STATUS_META_MAP,
	ENCOUNTER_TYPE_LABEL_MAP,
} from "../models/encounters-table.model";
import { useEncountersSearch } from "./use-encounters-search";

export interface EncounterActiveFilterChip {
	readonly id: string;
	readonly label: string;
	readonly onRemove: () => void;
}

export function useEncountersActiveFilters() {
	const {
		routeSearch,
		hasActiveFilters,
		toggleStatusFilter,
		toggleEncounterTypeFilter,
		toggleClosedTodayFilter,
		updateSearch,
		clearAllFilters,
	} = useEncountersSearch();

	const chips = useMemo<readonly EncounterActiveFilterChip[]>(() => {
		const list: EncounterActiveFilterChip[] = [];

		if (routeSearch.search?.trim()) {
			list.push({
				id: "search",
				label: `ค้นหา: "${routeSearch.search.trim()}"`,
				onRemove: () => updateSearch({ search: undefined, page: 1 }),
			});
		}

		if (routeSearch.closedTodayOnly) {
			list.push({
				id: "closed-today",
				label: "สถานะ: ปิดเคสวันนี้",
				onRemove: toggleClosedTodayFilter,
			});
		}

		for (const status of routeSearch.statuses ?? []) {
			list.push({
				id: `status-${status}`,
				label: `สถานะ: ${ENCOUNTER_STATUS_META_MAP[status].label}`,
				onRemove: () => toggleStatusFilter(status),
			});
		}

		for (const encounterType of routeSearch.encounterTypes ?? []) {
			list.push({
				id: `type-${encounterType}`,
				label: `ประเภท: ${ENCOUNTER_TYPE_LABEL_MAP[encounterType]}`,
				onRemove: () => toggleEncounterTypeFilter(encounterType),
			});
		}

		return list;
	}, [
		routeSearch.closedTodayOnly,
		routeSearch.encounterTypes,
		routeSearch.search,
		routeSearch.statuses,
		toggleClosedTodayFilter,
		toggleEncounterTypeFilter,
		toggleStatusFilter,
		updateSearch,
	]);

	return {
		chips,
		hasActiveFilters,
		clearAllFilters,
	};
}
