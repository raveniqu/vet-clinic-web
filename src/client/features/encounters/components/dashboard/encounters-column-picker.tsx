import { AppColumnPicker } from "#/client/shared/components/app-column-picker";
import { useEncountersColumns } from "../../hooks/use-encounters-columns";

export function EncountersColumnPicker() {
	const {
		columns,
		visibleColumnsCount,
		isDefaultColumns,
		isDesktop,
		toggleColumn,
		resetColumns,
	} = useEncountersColumns();

	return (
		<AppColumnPicker
			columns={columns}
			visibleColumnsCount={visibleColumnsCount}
			isDefaultColumns={isDefaultColumns}
			isDesktop={isDesktop}
			onToggleColumn={toggleColumn}
			onResetColumns={resetColumns}
		/>
	);
}
