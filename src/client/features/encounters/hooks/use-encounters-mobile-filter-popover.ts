import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getEmployeeRosterQuery } from "#/client/caches/employees/queries/get-employee-roster.query";
import {
	ENCOUNTER_STATUS_META_MAP,
	ENCOUNTER_STATUS_ORDER,
	ENCOUNTER_TYPE_LABEL_MAP,
	ENCOUNTER_TYPE_ORDER,
} from "../models/encounters-table.model";
import { useEncountersList } from "./use-encounters";
import { useEncountersSearch } from "./use-encounters-search";

export function useEncountersMobileFilterPopover() {
	const {
		routeSearch,
		apiSearch,
		activePopoverFilterCount,
		toggleEncounterTypeFilter,
		toggleVetFilter,
		toggleStatusFilter,
		clearAllFilters,
	} = useEncountersSearch();

	const listQuery = useEncountersList(apiSearch);
	const rosterQuery = useQuery(getEmployeeRosterQuery());

	const typeOptions = useMemo(
		() =>
			ENCOUNTER_TYPE_ORDER.map((value) => ({
				value,
				label: ENCOUNTER_TYPE_LABEL_MAP[value],
				checked: routeSearch.encounterTypes?.includes(value) ?? false,
			})),
		[routeSearch.encounterTypes],
	);

	const vetOptions = useMemo(() => {
		const listVets = listQuery.data?.vets;
		const resolvedVets =
			listVets && listVets.length > 0
				? listVets.map((vet) => ({
						veterinarianId: vet.veterinarianId,
						fullName: vet.fullName,
					}))
				: (rosterQuery.data?.employees ?? [])
						.filter(
							(emp) =>
								(emp.role === "CLINIC_OWNER" || emp.role === "VETERINARIAN") &&
								emp.status === "ACTIVE",
						)
						.map((emp) => ({
							veterinarianId: emp.employeeId,
							fullName: emp.fullName,
						}));

		return resolvedVets.map((vet) => ({
			value: vet.veterinarianId,
			label: vet.fullName,
			checked: routeSearch.vetIds?.includes(vet.veterinarianId) ?? false,
		}));
	}, [listQuery.data?.vets, rosterQuery.data?.employees, routeSearch.vetIds]);

	const statusOptions = useMemo(
		() =>
			ENCOUNTER_STATUS_ORDER.map((value) => ({
				value,
				label: ENCOUNTER_STATUS_META_MAP[value].label,
				checked: routeSearch.statuses?.includes(value) ?? false,
			})),
		[routeSearch.statuses],
	);

	return {
		activeFilterCount: activePopoverFilterCount,
		typeOptions,
		vetOptions,
		statusOptions,
		toggleEncounterTypeFilter,
		toggleVetFilter,
		toggleStatusFilter,
		clearAllFilters,
	};
}
