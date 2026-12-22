import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";
import {
	formatAllergyVerificationLabel,
	formatSafetyShortDate,
} from "#/client/shared/helpers/clinical-safety-display.helper";

export function useEncounterAllergiesCard() {
	const { merged, permissions } = useEncounterDetailContext();
	const {
		capabilities,
		activeAllergies,
		archivedAllergies,
		hasCriticalAllergy,
		openAllergySheet,
		openAllergyStatusDialog,
	} = useEncounterTabSafetyContext();

	const archivedFooterItems = archivedAllergies.map((allergy) => ({
		key: allergy.allergyId,
		title: allergy.allergenName,
		badges: [formatAllergyVerificationLabel(allergy.verificationStatus)],
		description: allergy.refutedOrResolvedReason
			? `เหตุผล: ${allergy.refutedOrResolvedReason}`
			: allergy.reactionDescription,
		meta: allergy.verifiedAt
			? `อัปเดตเมื่อ ${formatSafetyShortDate(allergy.verifiedAt)}`
			: undefined,
	}));

	return {
		allergyAssessmentStatus: merged.detail.encounter.allergyAssessmentStatus,
		activeAllergies,
		archivedFooterItems,
		hasCriticalAllergy,
		canAddAllergy: capabilities.canAddSafetyItem,
		canVerifyOrResolveSafetyItem: capabilities.canVerifyOrResolveSafetyItem,
		isVetAssistantMode: !permissions.canConfirmSafety,
		openAllergySheet: () => openAllergySheet(null),
		openAllergyStatusDialog,
	};
}
