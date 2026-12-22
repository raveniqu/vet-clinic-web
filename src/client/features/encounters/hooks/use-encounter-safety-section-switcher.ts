import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";

export function useEncounterSafetySectionSwitcher() {
	const { merged, activeSafetySection, setSafetySection } =
		useEncounterDetailContext();
	const {
		activeAlerts,
		activeAllergies,
		activeConditions,
		activePlans,
		visibleOverdueCount,
		visibleDueCount,
	} = useEncounterTabSafetyContext();

	const { encounter } = merged.detail;
	const vaccineSafetyAlerts = merged.vaccineBook?.safetyAlerts ?? [];
	const totalHistoryCount = merged.vaccineBook?.history.length ?? 0;

	const isUnassessed =
		encounter.allergyAssessmentStatus === "UNASSESSED" ||
		encounter.conditionAssessmentStatus === "UNASSESSED" ||
		merged.hasPendingInitialHealthReference;

	const activeSafetyItemsCount =
		activeAlerts.length +
		vaccineSafetyAlerts.length +
		activeAllergies.length +
		activeConditions.length;

	const hasHighRiskSafety =
		activeAlerts.some((item) => item.severity !== "INFO") ||
		activeAllergies.length > 0 ||
		vaccineSafetyAlerts.length > 0 ||
		activeConditions.some((item) => item.severity === "SEVERE");

	const urgentVaccinesCount = visibleOverdueCount + visibleDueCount;

	return {
		activeSafetySection,
		setSafetySection,
		isUnassessed,
		activeSafetyItemsCount,
		hasHighRiskSafety,
		urgentVaccinesCount,
		visibleOverdueCount,
		visibleDueCount,
		activePlansCount: activePlans.length,
		totalHistoryCount,
	};
}
