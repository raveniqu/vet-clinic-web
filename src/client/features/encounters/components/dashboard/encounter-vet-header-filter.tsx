import { useEncounterVetHeaderFilter } from "#/client/features/encounters/hooks/use-encounter-vet-header-filter";
import { AppColumnHeaderFilter } from "#/client/shared/components/app-column-header-filter";

export function EncounterVetHeaderFilter() {
	const { title, options, selectedValues, onToggleValue, onClear } =
		useEncounterVetHeaderFilter();

	return (
		<AppColumnHeaderFilter
			title={title}
			options={options}
			selectedValues={selectedValues}
			onToggleValue={onToggleValue}
			onClear={onClear}
			emptyLabel="ไม่พบรายชื่อสัตวแพทย์"
		/>
	);
}
