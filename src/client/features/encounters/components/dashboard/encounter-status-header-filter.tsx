import { useEncounterStatusHeaderFilter } from "#/client/features/encounters/hooks/use-encounter-status-header-filter";
import { AppColumnHeaderFilter } from "#/client/shared/components/app-column-header-filter";

export function EncounterStatusHeaderFilter() {
	const { title, options, selectedValues, onToggleValue, onClear } =
		useEncounterStatusHeaderFilter();

	return (
		<AppColumnHeaderFilter
			title={title}
			options={options}
			selectedValues={selectedValues}
			onToggleValue={onToggleValue}
			onClear={onClear}
		/>
	);
}
