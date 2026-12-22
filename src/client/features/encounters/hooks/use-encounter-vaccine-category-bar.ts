import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";

export function useEncounterVaccineCategoryBar() {
	const { activeCategory, setActiveCategory, categoryOptions } =
		useEncounterTabSafetyContext();

	return {
		activeCategory,
		setActiveCategory,
		categoryOptions,
	};
}
