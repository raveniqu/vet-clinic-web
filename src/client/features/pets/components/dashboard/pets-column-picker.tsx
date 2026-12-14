import { usePetsColumns } from "#/client/features/pets/hooks/use-pets-columns";
import { AppColumnPicker } from "#/client/shared/components/app-column-picker";

export function PetsColumnPicker() {
	const {
		columns,
		visibleColumnsCount,
		isDefaultColumns,
		isDesktop,
		toggleColumn,
		resetColumns,
	} = usePetsColumns();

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
