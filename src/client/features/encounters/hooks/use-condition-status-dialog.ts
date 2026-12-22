import { useStore } from "@tanstack/react-form";
import { useEffect, useState } from "react";
import { useUpdateEncounterChronicConditionStatusMutation } from "#/client/caches/encounters/mutates/update-encounter-chronic-condition-status.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import type { ConditionStatusDialogFormValues } from "#/client/features/encounters/models/encounters-safety-forms.model";
import {
	CONDITION_DIALOG_STATUS_OPTIONS,
	conditionStatusDialogFormSchema,
} from "#/client/features/encounters/models/encounters-safety-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";

function buildDefaultValues(
	conditionStatus: ConditionStatusDialogFormValues["conditionStatus"] = "CONTROLLED",
	managementNotes = "",
): ConditionStatusDialogFormValues {
	return {
		conditionStatus,
		managementNotes,
		resolvedReason: "",
	};
}

export function useConditionStatusDialog() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { capabilities, conditionStatusTarget, closeConditionStatusDialog } =
		useEncounterTabSafetyContext();
	const mutation = useUpdateEncounterChronicConditionStatusMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter } = merged.detail;
	const open = conditionStatusTarget !== null;

	const form = useAppForm({
		defaultValues: buildDefaultValues(),
		validators: {
			onSubmit: conditionStatusDialogFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (
				!conditionStatusTarget ||
				!capabilities.canVerifyOrResolveSafetyItem ||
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
						conditionId: conditionStatusTarget.condition.conditionId,
						conditionStatus: value.conditionStatus,
						managementNotes: value.managementNotes.trim(),
						resolvedReason: value.resolvedReason.trim() || null,
					},
				});
				closeConditionStatusDialog();
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถปรับสถานะโรคประจำตัวได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!conditionStatusTarget) return;
		setSubmitError(null);
		form.reset(
			buildDefaultValues(
				conditionStatusTarget.nextStatus,
				conditionStatusTarget.condition.managementNotes,
			),
		);
	}, [conditionStatusTarget, form]);

	const conditionStatusValue = useStore(
		form.store,
		(state) => state.values.conditionStatus,
	);
	const requiresReason = conditionStatusValue === "RESOLVED";

	const handleOpenChange = (nextOpen: boolean) => {
		if (mutation.isPending && !nextOpen) return;
		if (!nextOpen) closeConditionStatusDialog();
	};

	return {
		open,
		target: conditionStatusTarget,
		form,
		statusOptions: CONDITION_DIALOG_STATUS_OPTIONS,
		requiresReason,
		isPending: mutation.isPending,
		submitError,
		clearSubmitError: () => setSubmitError(null),
		onOpenChange: handleOpenChange,
		closeDialog: closeConditionStatusDialog,
	};
}
