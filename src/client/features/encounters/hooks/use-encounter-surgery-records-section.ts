import { useEncounterTabSurgeryContext } from "#/client/features/encounters/contexts/encounter-tab-surgery.context";
import { SURGERY_FILTER_LABELS } from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import type { SurgeryRecordsFilter } from "#/client/features/encounters/models/encounters-surgery-forms.model";

const FILTER_OPTIONS: readonly SurgeryRecordsFilter[] = [
	"ALL",
	"ACTIVE",
	"COMPLETED",
	"CANCELLED",
];

export function useEncounterSurgeryRecordsSection() {
	const {
		capabilities,
		surgeryRecords,
		filteredSurgeries,
		surgeryFilter,
		setSurgeryFilter,
		openStartSurgerySheet,
	} = useEncounterTabSurgeryContext();

	const filterOptions = FILTER_OPTIONS.map((value) => ({
		value,
		label: SURGERY_FILTER_LABELS[value],
	}));

	return {
		totalSurgeriesCount: surgeryRecords.length,
		filteredSurgeries,
		surgeryFilter,
		filterOptions,
		handleFilterChange: (nextValue: string | null) => {
			if (!nextValue) return;
			setSurgeryFilter(nextValue as SurgeryRecordsFilter);
		},
		canStartSurgery: capabilities.canManageSurgeryRecords,
		openStartSurgerySheet,
	};
}
