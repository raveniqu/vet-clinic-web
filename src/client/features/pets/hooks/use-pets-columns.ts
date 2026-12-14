import { useColumnPicker } from "#/client/shared/hooks/use-column-picker";
import { usePetsDashboardContext } from "../contexts/pets-dashboard.context";
import {
	DEFAULT_VISIBLE_PET_COLUMNS,
	PET_TABLE_COLUMNS,
} from "../models/pets-table.model";

export function usePetsColumns() {
	const { visibleColumns, toggleColumn, resetColumns } =
		usePetsDashboardContext();

	return useColumnPicker({
		allColumns: PET_TABLE_COLUMNS,
		visibleColumns,
		defaultVisibleColumns: DEFAULT_VISIBLE_PET_COLUMNS,
		toggleColumn,
		resetColumns,
	});
}
