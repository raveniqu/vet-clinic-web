import { useColumnPicker } from "#/client/shared/hooks/use-column-picker";
import { useEncountersDashboardContext } from "../contexts/encounters-dashboard.context";
import {
	DEFAULT_VISIBLE_ENCOUNTER_COLUMNS,
	ENCOUNTER_COLUMN_OPTIONS,
} from "../models/encounters-table.model";

export function useEncountersColumns() {
	const { visibleColumns, toggleColumn, resetColumns } =
		useEncountersDashboardContext();

	return useColumnPicker({
		allColumns: ENCOUNTER_COLUMN_OPTIONS,
		visibleColumns,
		defaultVisibleColumns: DEFAULT_VISIBLE_ENCOUNTER_COLUMNS,
		toggleColumn,
		resetColumns,
	});
}
