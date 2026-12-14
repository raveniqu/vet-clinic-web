import { usePetAllergyRecordsContext } from "#/client/features/pets/contexts/pet-allergy-records.context";
import { formatAllergyVerificationLabel } from "#/client/features/pets/helpers/pet-allergy-records.helper";
import { AppCollapsibleArchivedFooter } from "#/client/shared/components/app-collapsible-archived-footer";

export function PetAllergyArchivedFooter() {
	const { archivedAllergies, openAllergyDetail } =
		usePetAllergyRecordsContext();

	return (
		<AppCollapsibleArchivedFooter
			triggerPrefix="ประวัติที่ตรวจแล้วไม่แพ้หรือยุติแล้ว"
			items={archivedAllergies.map((allergy) => ({
				key: allergy.allergyId,
				title: allergy.allergenName,
				badges: [formatAllergyVerificationLabel(allergy.verificationStatus)],
				description:
					allergy.refutedOrResolvedReason ?? allergy.reactionDescription,
				onClick: () => openAllergyDetail(allergy.allergyId),
			}))}
		/>
	);
}
