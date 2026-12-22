import { useClipboardCopy } from "#/client/shared/hooks/use-clipboard-copy";
import { useEncounterDetailContext } from "../contexts/encounter-detail.context";
import {
	formatPatientSpecsSummary,
	formatPetStatusShortLabel,
	formatTemperamentGuidance,
	formatWeightDeltaLabel,
	formatWeightKgValue,
	getPetStatusQueueMeta,
	getPetTemperamentMeta,
} from "../helpers/encounter-detail-labels.helper";

export function useEncounterPatientContextCard() {
	const { merged } = useEncounterDetailContext();
	const { encounter, patientDemographics, weightSummary } = merged.detail;
	const { copyValue, isCopied } = useClipboardCopy<"petCode">();

	const temperamentMeta = getPetTemperamentMeta(
		patientDemographics.temperament,
	);
	const temperamentGuidance = formatTemperamentGuidance(
		patientDemographics.temperament,
	);
	const petStatusMeta = getPetStatusQueueMeta(encounter.petStatus);
	const specsSummary = formatPatientSpecsSummary({
		speciesName: encounter.speciesName,
		breedName: encounter.breedName,
		demographics: patientDemographics,
	});

	const weightText = formatWeightKgValue(weightSummary.latestWeightKg);
	const weightDelta = formatWeightDeltaLabel(weightSummary.deltaKg);
	const isDeceased = encounter.petStatus === "DECEASED";
	const isLost = encounter.petStatus === "LOST";

	const copyPetCode = () => {
		void copyValue("petCode", encounter.petCode);
	};

	return {
		encounter,
		patientDemographics,
		specsSummary,
		weightText,
		weightDelta,
		temperamentMeta,
		temperamentGuidance,
		petStatusMeta,
		petStatusShortLabel: formatPetStatusShortLabel(encounter.petStatus),
		isDeceased,
		isLost,
		canNavigatePetProfile: merged.canNavigatePetProfile,
		isPetCodeCopied: isCopied("petCode"),
		copyPetCode,
	};
}
