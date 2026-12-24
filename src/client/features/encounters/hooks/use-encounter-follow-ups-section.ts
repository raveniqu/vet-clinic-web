import { useMemo } from "react";
import { useEncounterTabDocumentsContext } from "#/client/features/encounters/contexts/encounter-tab-documents.context";
import type { EncounterFollowUpsFilter } from "#/client/features/encounters/models/encounters-documents-forms.model";
import {
	ENCOUNTER_FOLLOW_UPS_FILTER_LABELS,
	ENCOUNTER_FOLLOW_UPS_FILTER_ORDER,
} from "#/client/features/encounters/models/encounters-documents-forms.model";

export function useEncounterFollowUpsSection() {
	const {
		capabilities,
		followUps,
		filteredFollowUps,
		followUpFilter,
		setFollowUpFilter,
		openFollowUpSheet,
	} = useEncounterTabDocumentsContext();

	const filterOptions = useMemo(
		() =>
			ENCOUNTER_FOLLOW_UPS_FILTER_ORDER.map((value) => {
				const count =
					value === "ALL"
						? followUps.length
						: followUps.filter((item) => item.status === value).length;
				return {
					value,
					label: ENCOUNTER_FOLLOW_UPS_FILTER_LABELS[value],
					count,
				};
			}),
		[followUps],
	);

	const handleFilterChange = (nextValue: string) => {
		if (
			ENCOUNTER_FOLLOW_UPS_FILTER_ORDER.includes(
				nextValue as EncounterFollowUpsFilter,
			)
		) {
			setFollowUpFilter(nextValue as EncounterFollowUpsFilter);
		}
	};

	return {
		capabilities,
		followUps,
		filteredFollowUps,
		followUpFilter,
		filterOptions,
		handleFilterChange,
		resetFilter: () => setFollowUpFilter("ALL"),
		openCreateFollowUpSheet: openFollowUpSheet,
	};
}
