import { useStore } from "@tanstack/react-form";
import { useEffect, useState } from "react";
import { useDeactivateEncounterMedicalAlertMutation } from "#/client/caches/encounters/mutates/deactivate-encounter-medical-alert.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";
import type { DeactivateAlertDialogFormValues } from "#/client/features/encounters/models/encounters-safety-forms.model";
import {
	DEACTIVATE_ALERT_REASON_PRESETS,
	deactivateAlertDialogFormSchema,
} from "#/client/features/encounters/models/encounters-safety-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";

const INITIAL_VALUES: DeactivateAlertDialogFormValues = {
	deactivationReason: "",
};

export function useDeactivateMedicalAlertDialog() {
	const { merged } = useEncounterDetailContext();
	const { capabilities, deactivateAlertTarget, closeDeactivateAlertDialog } =
		useEncounterTabSafetyContext();
	const mutation = useDeactivateEncounterMedicalAlertMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter } = merged.detail;
	const open = deactivateAlertTarget !== null;

	const form = useAppForm({
		defaultValues: INITIAL_VALUES,
		validators: {
			onSubmit: deactivateAlertDialogFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (
				!deactivateAlertTarget ||
				!capabilities.canManageMedicalAlerts ||
				mutation.isPending
			) {
				return;
			}
			setSubmitError(null);
			try {
				await mutation.mutateAsync({
					encounterId: encounter.encounterId,
					payload: {
						petId: encounter.petId,
						alertId: deactivateAlertTarget.alertId,
						deactivationReason: value.deactivationReason.trim(),
					},
				});
				closeDeactivateAlertDialog();
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถปิดใช้งานข้อควรระวังได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!open) return;
		setSubmitError(null);
		form.reset(INITIAL_VALUES);
	}, [form, open]);

	const reasonValue = useStore(
		form.store,
		(state) => state.values.deactivationReason,
	);

	const applyPresetReason = (preset: string) => {
		form.setFieldValue("deactivationReason", preset);
	};

	const handleOpenChange = (nextOpen: boolean) => {
		if (mutation.isPending && !nextOpen) return;
		if (!nextOpen) closeDeactivateAlertDialog();
	};

	return {
		open,
		target: deactivateAlertTarget,
		form,
		presets: DEACTIVATE_ALERT_REASON_PRESETS,
		reasonValue,
		isPending: mutation.isPending,
		submitError,
		clearSubmitError: () => setSubmitError(null),
		applyPresetReason,
		onOpenChange: handleOpenChange,
		closeDialog: closeDeactivateAlertDialog,
	};
}
