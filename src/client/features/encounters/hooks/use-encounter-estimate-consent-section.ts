import { useEncounterTabSurgeryContext } from "#/client/features/encounters/contexts/encounter-tab-surgery.context";

export function useEncounterEstimateConsentSection() {
	const {
		capabilities,
		estimates,
		treatmentConsents,
		openEstimateSheet,
		openCreateConsentSheet,
	} = useEncounterTabSurgeryContext();

	const acceptedEstimate =
		estimates.find((item) => item.estimateStatus === "ACCEPTED") ?? null;

	return {
		estimates,
		treatmentConsents,
		canCreateEstimate: capabilities.canCreateOrPresentEstimate,
		canCreateConsent: capabilities.canManageConsents,
		openEstimateSheet,
		openCreateConsent: () =>
			openCreateConsentSheet(acceptedEstimate?.costEstimateId ?? null),
	};
}
