import { useStore } from "@tanstack/react-form";
import { useEffect, useState } from "react";
import { useSkipEncounterVaccinePlanMutation } from "#/client/caches/encounters/mutates/skip-encounter-vaccine-plan.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import type { SkipVaccinePlanDialogFormValues } from "#/client/features/encounters/models/encounters-safety-forms.model";
import {
	SKIP_PLAN_REASON_PRESETS,
	skipVaccinePlanDialogFormSchema,
} from "#/client/features/encounters/models/encounters-safety-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";

const INITIAL_VALUES: SkipVaccinePlanDialogFormValues = {
	reason: "",
};

export function useSkipVaccinePlanDialog() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { capabilities, skipPlanTarget, closeSkipPlanDialog } =
		useEncounterTabSafetyContext();
	const mutation = useSkipEncounterVaccinePlanMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter } = merged.detail;
	const open = skipPlanTarget !== null;

	const form = useAppForm({
		defaultValues: INITIAL_VALUES,
		validators: {
			onSubmit: skipVaccinePlanDialogFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (
				!skipPlanTarget ||
				!capabilities.canSkipVaccinePlan ||
				mutation.isPending
			) {
				return;
			}
			setSubmitError(null);
			const actor = resolveEncounterSafetyActor({
				currentStaff,
				permissions,
				fallbackVetId: encounter.veterinarianId,
			});
			try {
				await mutation.mutateAsync({
					encounterId: encounter.encounterId,
					...actor,
					payload: {
						petId: encounter.petId,
						planId: skipPlanTarget.planId,
						reason: value.reason.trim(),
					},
				});
				closeSkipPlanDialog();
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถบันทึกการข้ามรอบแผนวัคซีนได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!open) return;
		setSubmitError(null);
		form.reset(INITIAL_VALUES);
	}, [form, open]);

	const reasonValue = useStore(form.store, (state) => state.values.reason);

	const applyPresetReason = (preset: string) => {
		form.setFieldValue("reason", preset);
	};

	const handleOpenChange = (nextOpen: boolean) => {
		if (mutation.isPending && !nextOpen) return;
		if (!nextOpen) closeSkipPlanDialog();
	};

	return {
		open,
		target: skipPlanTarget,
		form,
		presets: SKIP_PLAN_REASON_PRESETS,
		reasonValue,
		isPending: mutation.isPending,
		submitError,
		clearSubmitError: () => setSubmitError(null),
		applyPresetReason,
		onOpenChange: handleOpenChange,
		closeDialog: closeSkipPlanDialog,
	};
}
