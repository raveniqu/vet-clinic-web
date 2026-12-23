import { useStore } from "@tanstack/react-form";
import { useEffect, useState } from "react";
import { useCancelEncounterPrescriptionMutation } from "#/client/caches/encounters/mutates/cancel-encounter-prescription.mutate";
import { useCancelEncounterPrescriptionItemMutation } from "#/client/caches/encounters/mutates/cancel-encounter-prescription-item.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabMedicationsContext } from "#/client/features/encounters/contexts/encounter-tab-medications.context";
import { focusFirstInvalidFormControl } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import {
	CANCEL_PRESCRIPTION_REASON_PRESETS,
	cancelPrescriptionFormSchema,
} from "#/client/features/encounters/models/encounters-medications-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";

export function useCancelPrescriptionDialog() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { capabilities, cancelTarget, closeCancelPrescriptionDialog } =
		useEncounterTabMedicationsContext();
	const cancelPrescriptionMutation = useCancelEncounterPrescriptionMutation();
	const cancelItemMutation = useCancelEncounterPrescriptionItemMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter } = merged.detail;
	const open = cancelTarget !== null;
	const isPending =
		cancelPrescriptionMutation.isPending || cancelItemMutation.isPending;

	const form = useAppForm({
		defaultValues: {
			cancellationReason: "",
		},
		validators: {
			onSubmit: cancelPrescriptionFormSchema,
		},
		onSubmitInvalid: () => {
			focusFirstInvalidFormControl();
		},
		onSubmit: async ({ value }) => {
			if (!cancelTarget || !capabilities.canManageOrders || isPending) return;
			setSubmitError(null);
			const actor = resolveEncounterSafetyActor({
				currentStaff,
				permissions,
				fallbackVetId: encounter.veterinarianId,
			});
			try {
				if (cancelTarget.kind === "PRESCRIPTION") {
					await cancelPrescriptionMutation.mutateAsync({
						encounterId: encounter.encounterId,
						...actor,
						prescriptionId: cancelTarget.prescription.prescriptionId,
						cancellationReason: value.cancellationReason.trim(),
					});
				} else {
					await cancelItemMutation.mutateAsync({
						encounterId: encounter.encounterId,
						...actor,
						prescriptionId: cancelTarget.prescription.prescriptionId,
						prescriptionItemId: cancelTarget.item.prescriptionItemId,
						cancellationReason: value.cancellationReason.trim(),
					});
				}
				closeCancelPrescriptionDialog();
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถยกเลิกใบสั่งยาหรือรายการยาได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!cancelTarget) return;
		setSubmitError(null);
		form.reset({ cancellationReason: "" });
	}, [cancelTarget, form]);

	const cancellationReasonValue = useStore(
		form.store,
		(state) => state.values.cancellationReason,
	);

	const applyPresetReason = (preset: string) => {
		form.setFieldValue("cancellationReason", preset);
	};

	const handleOpenChange = (nextOpen: boolean) => {
		if (isPending && !nextOpen) return;
		if (!nextOpen) closeCancelPrescriptionDialog();
	};

	return {
		open,
		cancelTarget,
		form,
		presets: CANCEL_PRESCRIPTION_REASON_PRESETS,
		cancellationReasonValue,
		isPending,
		submitError,
		applyPresetReason,
		onOpenChange: handleOpenChange,
		closeDialog: closeCancelPrescriptionDialog,
	};
}
