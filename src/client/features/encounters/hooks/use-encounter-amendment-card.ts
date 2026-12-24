import { useMemo } from "react";
import { useEncounterAmendmentItemContext } from "#/client/features/encounters/contexts/encounter-amendment-item.context";
import { formatEncounterStartedLabel } from "#/client/features/encounters/helpers/encounter-time.helper";
import { AMENDMENT_TARGET_SECTION_LABELS } from "#/client/features/encounters/models/encounters-documents-forms.model";

export function useEncounterAmendmentCard() {
	const { amendment } = useEncounterAmendmentItemContext();

	return useMemo(
		() => ({
			amendment,
			targetSectionLabel:
				AMENDMENT_TARGET_SECTION_LABELS[amendment.targetSection],
			createdAtLabel: formatEncounterStartedLabel(amendment.createdAt),
		}),
		[amendment],
	);
}
