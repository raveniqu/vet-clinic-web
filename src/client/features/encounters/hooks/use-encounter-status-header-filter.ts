import { useCallback, useMemo } from "react";
import type { ColumnHeaderFilterOption } from "#/client/shared/components/app-column-header-filter";
import type { EncounterStatusDto } from "#/shared/schemas/encounters/encounter-enums.schema";
import {
	ENCOUNTER_STATUS_META_MAP,
	ENCOUNTER_STATUS_ORDER,
} from "../models/encounters-table.model";
import { useEncountersSearch } from "./use-encounters-search";

export function useEncounterStatusHeaderFilter() {
	const { routeSearch, toggleStatusFilter, clearStatusFilter } =
		useEncountersSearch();

	const options = useMemo<
		readonly ColumnHeaderFilterOption<EncounterStatusDto>[]
	>(
		() =>
			ENCOUNTER_STATUS_ORDER.map((value) => ({
				value,
				label: ENCOUNTER_STATUS_META_MAP[value].label,
			})),
		[],
	);

	const selectedValues = useMemo<readonly EncounterStatusDto[]>(
		() => routeSearch.statuses ?? [],
		[routeSearch.statuses],
	);

	const onToggleValue = useCallback(
		(value: EncounterStatusDto) => {
			toggleStatusFilter(value);
		},
		[toggleStatusFilter],
	);

	return {
		title: "สถานะเคส",
		options,
		selectedValues,
		onToggleValue,
		onClear: clearStatusFilter,
	};
}
