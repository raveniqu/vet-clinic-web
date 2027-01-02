import { useMemo } from "react";
import {
	ENCOUNTER_STATUS_META_MAP,
	ENCOUNTER_STATUS_ORDER,
	ENCOUNTER_TYPE_LABEL_MAP,
	ENCOUNTER_TYPE_ORDER,
} from "../models/encounters-table.model";
import { useEncountersSearch } from "./use-encounters-search";

export function useEncountersMobileFilterPopover() {
	const {
		routeSearch,
		activePopoverFilterCount,
		toggleEncounterTypeFilter,
		toggleStatusFilter,
		clearAllFilters,
	} = useEncountersSearch();

	const typeOptions = useMemo(
		() =>
			ENCOUNTER_TYPE_ORDER.map((value) => ({
				value,
				label: ENCOUNTER_TYPE_LABEL_MAP[value],
				checked: routeSearch.encounterTypes?.includes(value) ?? false,
			})),
		[routeSearch.encounterTypes],
	);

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
		statusOptions,
		toggleEncounterTypeFilter,
		toggleStatusFilter,
		clearAllFilters,
	};
}
