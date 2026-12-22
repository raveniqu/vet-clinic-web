import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";

export function useEncounterSafetyReadOnlyBanner() {
	const { merged } = useEncounterDetailContext();
	const { capabilities } = useEncounterTabSafetyContext();

	const statusKind = capabilities.isPetDeceased
		? ("DECEASED" as const)
		: capabilities.isCancelled
			? ("CANCELLED" as const)
			: capabilities.isClosed
				? ("CLOSED" as const)
				: null;

	return {
		statusKind,
		petName: merged.detail.encounter.petName,
		encounterNumber: merged.detail.encounter.encounterNumber,
		canReportAdverseReactionNow: capabilities.canReportAdverseReactionNow,
	};
}
