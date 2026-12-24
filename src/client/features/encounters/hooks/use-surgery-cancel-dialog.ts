import { useEffect, useId, useState } from "react";
import { useTransitionSurgeryStatusMutation } from "#/client/caches/encounters/mutates/transition-surgery-status.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSurgeryContext } from "#/client/features/encounters/contexts/encounter-tab-surgery.context";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import type { SurgeryCancelDialogFormValues } from "#/client/features/encounters/models/encounters-surgery-forms.model";
import {
	SURGERY_CANCEL_REASON_PRESETS,
	surgeryCancelDialogFormSchema,
} from "#/client/features/encounters/models/encounters-surgery-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";

export function useSurgeryCancelDialog() {
	const formId = useId();
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { cancelTargetSurgery, closeCancelDialog } =
		useEncounterTabSurgeryContext();
	const mutation = useTransitionSurgeryStatusMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter } = merged.detail;
	const actor = resolveEncounterSafetyActor({
		currentStaff,
		permissions,
		fallbackVetId: encounter.veterinarianId,
	});

	const form = useAppForm({
		defaultValues: {
			cancellationReason: "",
		} as SurgeryCancelDialogFormValues,
		validators: {
			onSubmit: surgeryCancelDialogFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (mutation.isPending || !cancelTargetSurgery) return;
			setSubmitError(null);

			try {
				await mutation.mutateAsync({
					payload: {
						encounterId: encounter.encounterId,
						actorStaffId: actor.actorStaffId,
						actorRole: actor.actorRole,
						surgeryRecordId: cancelTargetSurgery.surgeryRecordId,
						targetStatus: "CANCELLED",
						cancellationReason: value.cancellationReason.trim(),
						shouldUpdatePetNeutered: false,
						shouldCreateSutureRemovalFollowUp: false,
					},
				});
				closeCancelDialog();
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถยกเลิกบันทึกผ่าตัดได้ กรุณาลองใหม่",
				);
			}
		},
	});

	useEffect(() => {
		if (!cancelTargetSurgery) return;
		setSubmitError(null);
		form.reset({ cancellationReason: "" });
	}, [cancelTargetSurgery, form]);

	return {
		open: Boolean(cancelTargetSurgery),
		surgery: cancelTargetSurgery,
		formId,
		form,
		presetReasons: SURGERY_CANCEL_REASON_PRESETS,
		selectPresetReason: (reason: string) =>
			form.setFieldValue("cancellationReason", reason),
		submitError,
		isPending: mutation.isPending,
		onOpenChange: (nextOpen: boolean) => {
			if (!nextOpen && !mutation.isPending) {
				closeCancelDialog();
			}
		},
	};
}
