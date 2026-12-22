import { useEncountersColumns } from "#/client/features/encounters/hooks/use-encounters-columns";
import { AppColumnPicker } from "#/client/shared/components/app-column-picker";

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
