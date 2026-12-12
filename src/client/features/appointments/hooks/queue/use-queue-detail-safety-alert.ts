import { useQueueDetailContext } from "#/client/features/appointments/contexts/queue/queue-detail.context";
import {
	formatTemperamentGuidance,
	getPetTemperamentMeta,
} from "#/client/shared/helpers/pet-display.helper";

export function useQueueDetailSafetyAlert() {
	const { selectedEntry } = useQueueDetailContext();

	if (!selectedEntry) {
		return {
			shouldRender: false as const,
			tone: "warning" as const,
			isPendingProfileCompletion: false,
			temperamentCautionLabel: null,
			allergies: [] as readonly string[],
			chronicConditions: [] as readonly string[],
			criticalAlerts: [] as readonly string[],
			needsAllergyAssessmentNotice: false,
		};
	}

	const isPendingProfileCompletion =
		selectedEntry.registrationCompleteness === "EMERGENCY_MINIMAL";
	const temperamentMeta = getPetTemperamentMeta(
		selectedEntry.petDemographics.temperament,
	);
	const temperamentCautionLabel = temperamentMeta.requiresCaution
		? formatTemperamentGuidance(selectedEntry.petDemographics.temperament)
		: null;

	const {
		allergies,
		chronicConditions,
		criticalAlerts,
		allergyAssessmentStatus,
	} = selectedEntry.clinicalSafety;
	const needsAllergyAssessmentNotice = allergyAssessmentStatus === "UNASSESSED";

	const shouldRender =
		isPendingProfileCompletion ||
		temperamentCautionLabel !== null ||
		allergies.length > 0 ||
		chronicConditions.length > 0 ||
		criticalAlerts.length > 0 ||
		needsAllergyAssessmentNotice;

	const tone: "destructive" | "warning" =
		criticalAlerts.length > 0 ||
		allergies.length > 0 ||
		temperamentMeta.tone === "negative"
			? "destructive"
			: "warning";

	return {
		shouldRender,
		tone,
		isPendingProfileCompletion,
		temperamentCautionLabel,
		allergies,
		chronicConditions,
		criticalAlerts,
		needsAllergyAssessmentNotice,
	};
}
