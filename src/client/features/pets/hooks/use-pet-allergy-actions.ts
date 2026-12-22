import { useCallback } from "react";
import { usePetAllergyRecordsContext } from "#/client/features/pets/contexts/pet-allergy-records.context";
import { usePetEncounterNavigation } from "#/client/features/pets/hooks/use-pet-encounter-navigation";

export function usePetAllergyActions() {
	const { petId } = usePetAllergyRecordsContext();
	const { openMedicalRecordTab, openEncounterRecordTab } =
		usePetEncounterNavigation(Number(petId));

	const onOpenMedicalRecord = useCallback(() => {
		void openMedicalRecordTab();
	}, [openMedicalRecordTab]);

	const onOpenEncounterRecord = useCallback(
		(encounterCode: string) => {
			void openEncounterRecordTab(encounterCode);
		},
		[openEncounterRecordTab],
	);

	return {
		onOpenMedicalRecord,
		onOpenEncounterRecord,
	};
}
