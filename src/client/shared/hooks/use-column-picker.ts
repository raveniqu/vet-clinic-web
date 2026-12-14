import { useMemo } from "react";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export interface ColumnPickerOption<TKey extends string = string> {
	readonly key: TKey;
	readonly label: string;
	readonly locked?: boolean;
}

export interface UseColumnPickerOptions<TKey extends string> {
	readonly allColumns: readonly ColumnPickerOption<TKey>[];
	readonly visibleColumns: readonly TKey[];
	readonly defaultVisibleColumns: readonly TKey[];
	readonly toggleColumn: (column: TKey) => void;
	readonly resetColumns: () => void;
}

export function useColumnPicker<TKey extends string>({
	allColumns,
	visibleColumns,
	defaultVisibleColumns,
	toggleColumn,
	resetColumns,
}: UseColumnPickerOptions<TKey>) {
	const isMobile = useIsMobile();
	const isDesktop = !isMobile;

	const columns = useMemo(
		() =>
			allColumns.map((col) => ({
				...col,
				checked: visibleColumns.includes(col.key),
			})),
		[allColumns, visibleColumns],
	);

	const isDefaultColumns = useMemo(() => {
		if (visibleColumns.length !== defaultVisibleColumns.length) {
			return false;
		}
		return defaultVisibleColumns.every(
			(key, index) => visibleColumns[index] === key,
		);
	}, [defaultVisibleColumns, visibleColumns]);

	return {
		columns,
		visibleColumnsCount: visibleColumns.length,
		isDefaultColumns,
		isDesktop,
		toggleColumn,
		resetColumns,
	};
}
