import { useState } from "react";
import { useRemoveEncounterClinicServiceMutation } from "#/client/caches/encounters/mutates/remove-encounter-clinic-service.mutate";
import { useRemoveEncounterInClinicMedicationMutation } from "#/client/caches/encounters/mutates/remove-encounter-in-clinic-medication.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabMedicationsContext } from "#/client/features/encounters/contexts/encounter-tab-medications.context";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";

export function useRemoveInClinicChargeDialog() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { capabilities, removeTarget, closeRemoveChargeDialog } =
		useEncounterTabMedicationsContext();
	const removeServiceMutation = useRemoveEncounterClinicServiceMutation();
	const removeInClinicMedMutation =
		useRemoveEncounterInClinicMedicationMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter } = merged.detail;
	const open = removeTarget !== null;
	const isPending =
		removeServiceMutation.isPending || removeInClinicMedMutation.isPending;

	const handleConfirmRemove = async () => {
		if (!removeTarget || !capabilities.canManageOrders || isPending) return;
		setSubmitError(null);
		const actor = resolveEncounterSafetyActor({
			currentStaff,
			permissions,
			fallbackVetId: encounter.veterinarianId,
		});
		try {
			if (removeTarget.kind === "SERVICE_CHARGE") {
				await removeServiceMutation.mutateAsync({
					encounterId: encounter.encounterId,
					...actor,
					serviceChargeId: removeTarget.charge.serviceChargeId,
				});
			} else {
				await removeInClinicMedMutation.mutateAsync({
					encounterId: encounter.encounterId,
					...actor,
					inClinicMedicationId: removeTarget.medication.inClinicMedicationId,
				});
			}
			closeRemoveChargeDialog();
		} catch (error) {
			setSubmitError(
				error instanceof Error
					? error.message
					: "ไม่สามารถลบรายการที่เลือกได้ กรุณาลองใหม่อีกครั้ง",
			);
		}
	};

	const handleOpenChange = (nextOpen: boolean) => {
		if (isPending && !nextOpen) return;
		if (!nextOpen) {
			setSubmitError(null);
			closeRemoveChargeDialog();
		}
	};

	return {
		open,
		removeTarget,
		isPending,
		submitError,
		onOpenChange: handleOpenChange,
		handleConfirmRemove,
	};
}
