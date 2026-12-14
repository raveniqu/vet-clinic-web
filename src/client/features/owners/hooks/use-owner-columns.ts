import { useColumnPicker } from "#/client/shared/hooks/use-column-picker";
import { useOwnersDashboardContext } from "../contexts/owners-dashboard.context";
import {
	DEFAULT_VISIBLE_OWNER_COLUMNS,
	OWNER_TABLE_COLUMNS,
} from "../models/owners-table.model";

export function useOwnerColumns() {
	const { visibleColumns, toggleColumn, resetColumns } =
		useOwnersDashboardContext();

	return useColumnPicker({
		allColumns: OWNER_TABLE_COLUMNS,
		visibleColumns,
		defaultVisibleColumns: DEFAULT_VISIBLE_OWNER_COLUMNS,
		toggleColumn,
		resetColumns,
	});
}
