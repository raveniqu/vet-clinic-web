import { useEncounterDetailContext } from "../contexts/encounter-detail.context";

export function useEncounterInitialHistoryCard() {
	const { merged, setActiveTab } = useEncounterDetailContext();
	const { initialAllergyHistory, initialMedicalHistory, encounter } =
		merged.detail;

	const needsAllergyReview = encounter.allergyAssessmentStatus === "UNASSESSED";
	const needsConditionReview =
		encounter.conditionAssessmentStatus === "UNASSESSED";

	return {
		shouldRender: merged.hasPendingInitialHealthReference,
		petName: encounter.petName,
		initialAllergyHistory: initialAllergyHistory?.trim() || null,
		initialMedicalHistory: initialMedicalHistory?.trim() || null,
		needsAllergyReview,
		needsConditionReview,
		goToSafetyTab: () => setActiveTab("safety-vaccines", "safety"),
	};
}
