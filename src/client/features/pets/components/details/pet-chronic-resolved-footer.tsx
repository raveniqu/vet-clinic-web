import { usePetAllergyRecordsContext } from "#/client/features/pets/contexts/pet-allergy-records.context";
import { formatConditionStatusLabel } from "#/client/features/pets/helpers/pet-allergy-records.helper";
import { AppCollapsibleArchivedFooter } from "#/client/shared/components/app-collapsible-archived-footer";

export function PetChronicResolvedFooter() {
	const { resolvedConditions, openConditionDetail } =
		usePetAllergyRecordsContext();

	return (
		<AppCollapsibleArchivedFooter
			triggerPrefix="โรคที่รักษาหายหรือสิ้นสุดแล้ว"
			items={resolvedConditions.map((condition) => ({
				key: condition.conditionId,
				title: condition.conditionName,
				badges: [formatConditionStatusLabel(condition.conditionStatus)],
				description: condition.resolvedReason ?? condition.managementNotes,
				onClick: () => openConditionDetail(condition.conditionId),
			}))}
		/>
	);
}
