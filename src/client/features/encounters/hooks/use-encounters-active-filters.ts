import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getEmployeeRosterQuery } from "#/client/caches/employees/queries/get-employee-roster.query";
import {
	ENCOUNTER_STATUS_META_MAP,
	ENCOUNTER_TYPE_LABEL_MAP,
} from "../models/encounters-table.model";
import { useEncountersList } from "./use-encounters";
import { useEncountersSearch } from "./use-encounters-search";

export interface EncounterActiveFilterChip {
	readonly id: string;
	readonly label: string;
	readonly onRemove: () => void;
}

export function useEncountersActiveFilters() {
	const {
		routeSearch,
		apiSearch,
		hasActiveFilters,
		toggleStatusFilter,
		toggleEncounterTypeFilter,
		toggleVetFilter,
		toggleClosedTodayFilter,
		updateSearch,
		clearAllFilters,
	} = useEncountersSearch();

	const listQuery = useEncountersList(apiSearch);
	const rosterQuery = useQuery(getEmployeeRosterQuery());

	const vetNameById = useMemo(() => {
		const map = new Map<number, string>();
		for (const emp of rosterQuery.data?.employees ?? []) {
			if (emp.role === "CLINIC_OWNER" || emp.role === "VETERINARIAN") {
				map.set(emp.employeeId, emp.fullName);
			}
		}
		for (const vet of listQuery.data?.vets ?? []) {
			map.set(vet.veterinarianId, vet.fullName);
		}
		return map;
	}, [listQuery.data?.vets, rosterQuery.data?.employees]);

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

		for (const vetId of routeSearch.vetIds ?? []) {
			list.push({
				id: `vet-${vetId}`,
				label: `สัตวแพทย์: ${vetNameById.get(vetId) ?? `#${vetId}`}`,
				onRemove: () => toggleVetFilter(vetId),
			});
		}

		return list;
	}, [
		routeSearch.closedTodayOnly,
		routeSearch.encounterTypes,
		routeSearch.search,
		routeSearch.statuses,
		routeSearch.vetIds,
		toggleClosedTodayFilter,
		toggleEncounterTypeFilter,
		toggleStatusFilter,
		toggleVetFilter,
		updateSearch,
		vetNameById,
	]);

	return {
		chips,
		hasActiveFilters,
		clearAllFilters,
	};
}
