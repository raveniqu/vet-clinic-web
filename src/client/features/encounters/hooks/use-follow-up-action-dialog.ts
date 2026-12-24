import { useEffect, useId, useState } from "react";
import { useCancelEncounterFollowUpMutation } from "#/client/caches/encounters/mutates/cancel-encounter-follow-up.mutate";
import { useCompleteEncounterFollowUpMutation } from "#/client/caches/encounters/mutates/complete-encounter-follow-up.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabDocumentsContext } from "#/client/features/encounters/contexts/encounter-tab-documents.context";
import { focusFirstInvalidFormControl } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import type { FollowUpActionDialogFormValues } from "#/client/features/encounters/models/encounters-documents-forms.model";
import {
	FOLLOW_UP_CANCEL_PRESETS,
	FOLLOW_UP_COMPLETE_PRESETS,
	FOLLOW_UP_TYPE_LABELS,
	followUpActionDialogFormSchema,
} from "#/client/features/encounters/models/encounters-documents-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";

export function useFollowUpActionDialog() {
	const formId = useId();
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { followUpActionTarget, closeFollowUpActionDialog } =
		useEncounterTabDocumentsContext();

	const completeMutation = useCompleteEncounterFollowUpMutation();
	const cancelMutation = useCancelEncounterFollowUpMutation();
	const isPending = completeMutation.isPending || cancelMutation.isPending;

	const [submitError, setSubmitError] = useState<string | null>(null);
	const { encounter } = merged.detail;
	const actor = resolveEncounterSafetyActor({
		currentStaff,
		permissions,
		fallbackVetId: encounter.veterinarianId,
	});

	const mode = followUpActionTarget?.mode ?? "complete";
	const followUp = followUpActionTarget?.followUp ?? null;

	const form = useAppForm({
		defaultValues: {
			note: "",
		} as FollowUpActionDialogFormValues,
		validators: {
			onSubmit: followUpActionDialogFormSchema,
		},
		onSubmitInvalid: () => {
			focusFirstInvalidFormControl();
		},
		onSubmit: async ({ value }) => {
			if (!followUp || isPending) return;
			const trimmedNote = value.note.trim();

			if (mode === "cancel" && trimmedNote.length < 3) {
				setSubmitError("กรุณาระบุเหตุผลในการยกเลิกการติดตามผลอย่างน้อย 3 ตัวอักษร");
				return;
			}

			setSubmitError(null);
			try {
				if (mode === "complete") {
					await completeMutation.mutateAsync({
						encounterId: encounter.encounterId,
						actorStaffId: actor.actorStaffId,
						actorRole: actor.actorRole,
						followUpId: followUp.followUpId,
						completionNotes: trimmedNote || null,
					});
				} else {
					await cancelMutation.mutateAsync({
						encounterId: encounter.encounterId,
						actorStaffId: actor.actorStaffId,
						actorRole: actor.actorRole,
						followUpId: followUp.followUpId,
						cancellationReason: trimmedNote,
					});
				}
				closeFollowUpActionDialog();
			} catch (err) {
				setSubmitError(
					err instanceof Error
						? err.message
						: "ไม่สามารถอัปเดตสถานะรายการติดตามผลได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!followUpActionTarget) return;
		setSubmitError(null);
		form.reset({ note: "" });
	}, [followUpActionTarget, form]);

	const handleOpenChange = (nextOpen: boolean) => {
		if (!nextOpen && !isPending) {
			closeFollowUpActionDialog();
		}
	};

	const selectPresetNote = (preset: string) => {
		form.setFieldValue("note", preset);
		setSubmitError(null);
	};

	return {
		open: followUpActionTarget !== null,
		mode,
		followUp,
		followUpTypeLabel: followUp
			? FOLLOW_UP_TYPE_LABELS[followUp.followUpType]
			: "",
		formId,
		form,
		presetNotes:
			mode === "complete"
				? FOLLOW_UP_COMPLETE_PRESETS
				: FOLLOW_UP_CANCEL_PRESETS,
		selectPresetNote,
		submitError,
		isPending,
		onOpenChange: handleOpenChange,
	};
}
