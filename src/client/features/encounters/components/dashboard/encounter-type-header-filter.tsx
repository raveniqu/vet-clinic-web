import { useEncounterTypeHeaderFilter } from "#/client/features/encounters/hooks/use-encounter-type-header-filter";
import { AppColumnHeaderFilter } from "#/client/shared/components/app-column-header-filter";

export function EncounterTypeHeaderFilter() {
	const { title, options, selectedValues, onToggleValue, onClear } =
		useEncounterTypeHeaderFilter();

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
