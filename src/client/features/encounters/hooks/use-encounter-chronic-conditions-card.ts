import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";
import { formatConditionStatusLabel } from "#/client/shared/helpers/clinical-safety-display.helper";

export function useEncounterChronicConditionsCard() {
	const { merged, permissions } = useEncounterDetailContext();
	const {
		capabilities,
		activeConditions,
		resolvedConditions,
		hasSevereCondition,
		openConditionSheet,
		openConditionStatusDialog,
	} = useEncounterTabSafetyContext();

	const resolvedFooterItems = resolvedConditions.map((condition) => ({
		key: condition.conditionId,
		title: condition.conditionName,
		badges: [formatConditionStatusLabel(condition.conditionStatus)],
		description: condition.resolvedReason ?? condition.managementNotes,
	}));

	return {
		conditionAssessmentStatus:
			merged.detail.encounter.conditionAssessmentStatus,
		activeConditions,
		resolvedFooterItems,
		hasSevereCondition,
		canAddCondition: capabilities.canAddSafetyItem,
		canVerifyOrResolveSafetyItem: capabilities.canVerifyOrResolveSafetyItem,
		isVetAssistantMode: !permissions.canConfirmSafety,
		openConditionSheet: () => openConditionSheet(null),
		openConditionStatusDialog,
	};
}
