import { useOwnerColumns } from "#/client/features/owners/hooks/use-owner-columns";
import { AppColumnPicker } from "#/client/shared/components/app-column-picker";

export function OwnersColumnPicker() {
	const {
		columns,
		visibleColumnsCount,
		isDefaultColumns,
		isDesktop,
		toggleColumn,
		resetColumns,
	} = useOwnerColumns();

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
