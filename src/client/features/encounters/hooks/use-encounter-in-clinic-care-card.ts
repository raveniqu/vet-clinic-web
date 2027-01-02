import { useState } from "react";
import { useToggleEncounterInClinicMedicationBillableMutation } from "#/client/caches/encounters/mutates/toggle-encounter-in-clinic-medication-billable.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabMedicationsContext } from "#/client/features/encounters/contexts/encounter-tab-medications.context";
import type { EncounterInClinicMedicationDto } from "#/shared/schemas/encounters/encounter-responses.schema";

export function useEncounterInClinicCareCard() {
	const { merged, setActiveTab } = useEncounterDetailContext();
	const {
		capabilities,
		unifiedServiceCharges,
		inClinicMedications,
		openServiceSheet,
		openInClinicMedSheet,
		openRemoveChargeDialog,
	} = useEncounterTabMedicationsContext();
	const toggleBillableMutation =
		useToggleEncounterInClinicMedicationBillableMutation();
	const [pendingToggleMedicationId, setPendingToggleMedicationId] = useState<
		number | null
	>(null);

	const { encounter } = merged.detail;

	const handleToggleInClinicBillable = async (
		medication: EncounterInClinicMedicationDto,
	) => {
		if (!capabilities.canManageOrders || toggleBillableMutation.isPending) {
			return;
		}
		setPendingToggleMedicationId(medication.inClinicMedicationId);
		try {
			await toggleBillableMutation.mutateAsync({
				encounterId: encounter.encounterId,
				inClinicMedicationId: medication.inClinicMedicationId,
				isBillable: !medication.isBillable,
			});
		} finally {
			setPendingToggleMedicationId(null);
		}
	};

	const goToVaccinesTab = () => {
		setActiveTab("safety-vaccines", "vaccines");
	};

	return {
		unifiedServiceCharges,
		inClinicMedications,
		canManageOrders: capabilities.canManageOrders,
		isTogglingBillable: toggleBillableMutation.isPending,
		pendingToggleMedicationId,
		openServiceSheet,
		openInClinicMedSheet,
		openRemoveChargeDialog,
		handleToggleInClinicBillable,
		goToVaccinesTab,
	};
}
