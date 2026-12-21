import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { getEmployeeRosterQuery } from "#/client/caches/employees/queries/get-employee-roster.query";
import type { ColumnHeaderFilterOption } from "#/client/shared/components/app-column-header-filter";
import { useEncountersList } from "./use-encounters";
import { useEncountersSearch } from "./use-encounters-search";

export function useEncounterVetHeaderFilter() {
	const { routeSearch, apiSearch, toggleVetFilter, clearVetFilter } =
		useEncountersSearch();
	const listQuery = useEncountersList(apiSearch);
	const rosterQuery = useQuery(getEmployeeRosterQuery());

	const options = useMemo<readonly ColumnHeaderFilterOption<string>[]>(() => {
		const listVets = listQuery.data?.vets;
		if (listVets && listVets.length > 0) {
			return listVets.map((vet) => ({
				value: String(vet.veterinarianId),
				label: vet.fullName,
			}));
		}

		return (rosterQuery.data?.employees ?? [])
			.filter(
				(emp) =>
					(emp.role === "CLINIC_OWNER" || emp.role === "VETERINARIAN") &&
					emp.status === "ACTIVE",
			)
			.map((emp) => ({
				value: String(emp.employeeId),
				label: emp.fullName,
			}));
	}, [listQuery.data?.vets, rosterQuery.data?.employees]);

	const selectedValues = useMemo<readonly string[]>(
		() => (routeSearch.vetIds ?? []).map(String),
		[routeSearch.vetIds],
	);

	const onToggleValue = useCallback(
		(value: string) => {
			const parsed = Number(value);
			if (Number.isInteger(parsed) && parsed > 0) {
				toggleVetFilter(parsed);
			}
		},
		[toggleVetFilter],
	);

	return {
		title: "สัตวแพทย์",
		options,
		selectedValues,
		onToggleValue,
		onClear: clearVetFilter,
	};
}
