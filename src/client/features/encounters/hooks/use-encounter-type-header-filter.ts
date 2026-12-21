import { useCallback, useMemo } from "react";
import type { ColumnHeaderFilterOption } from "#/client/shared/components/app-column-header-filter";
import type { EncounterTypeDto } from "#/shared/schemas/encounters/encounter-enums.schema";
import {
	ENCOUNTER_TYPE_LABEL_MAP,
	ENCOUNTER_TYPE_ORDER,
} from "../models/encounters-table.model";
import { useEncountersSearch } from "./use-encounters-search";

export function useEncounterTypeHeaderFilter() {
	const { routeSearch, toggleEncounterTypeFilter, clearEncounterTypeFilter } =
		useEncountersSearch();

	const options = useMemo<
		readonly ColumnHeaderFilterOption<EncounterTypeDto>[]
	>(
		() =>
			ENCOUNTER_TYPE_ORDER.map((value) => ({
				value,
				label: ENCOUNTER_TYPE_LABEL_MAP[value],
			})),
		[],
	);

	const selectedValues = useMemo<readonly EncounterTypeDto[]>(
		() => routeSearch.encounterTypes ?? [],
		[routeSearch.encounterTypes],
	);

	const onToggleValue = useCallback(
		(value: EncounterTypeDto) => {
			toggleEncounterTypeFilter(value);
		},
		[toggleEncounterTypeFilter],
	);

	return {
		title: "ประเภทเคส",
		options,
		selectedValues,
		onToggleValue,
		onClear: clearEncounterTypeFilter,
	};
}
