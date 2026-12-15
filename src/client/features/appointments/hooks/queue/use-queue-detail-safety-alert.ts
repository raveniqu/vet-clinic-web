import { useQueueDetailContext } from "#/client/features/appointments/contexts/queue/queue-detail.context";
import {
	APPOINTMENT_DOMAIN_CAPABILITIES,
	APPOINTMENT_DOMAIN_CAPABILITY_TOOLTIPS,
} from "#/client/features/appointments/models/appointment-domain-capabilities.model";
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
			clinicalSafetyPromotionNote: null as string | null,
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
		clinicalSafetyPromotionNote:
			APPOINTMENT_DOMAIN_CAPABILITIES.enableD03ClinicalSafetyPromotion
				? null
				: APPOINTMENT_DOMAIN_CAPABILITY_TOOLTIPS.d03ClinicalSafetyPromotion,
	};
}
