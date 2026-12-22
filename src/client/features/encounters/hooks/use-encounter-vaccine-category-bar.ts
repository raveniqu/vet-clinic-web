import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";

export function useEncounterVaccineCategoryBar() {
	const {
		capabilities,
		activeCategory,
		setActiveCategory,
		categoryOptions,
		openVaccinePlanSheet,
		openOffPlanVaccineSheet,
	} = useEncounterTabSafetyContext();

	return {
		activeCategory,
		setActiveCategory,
		categoryOptions,
		canPrepareVaccinePlan: capabilities.canPrepareVaccinePlan,
		canRecordVaccination: capabilities.canRecordVaccination,
		openVaccinePlanSheet,
		openOffPlanVaccineSheet,
	};
}
