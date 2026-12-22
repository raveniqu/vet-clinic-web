import { useEffect, useState } from "react";
import { useReportVaccineAdverseReactionMutation } from "#/client/caches/encounters/mutates/report-vaccine-adverse-reaction.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import type { AdverseReactionDialogFormValues } from "#/client/features/encounters/models/encounters-safety-forms.model";
import {
	ADVERSE_REACTION_SEVERITY_OPTIONS,
	adverseReactionDialogFormSchema,
} from "#/client/features/encounters/models/encounters-safety-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";

const INITIAL_VALUES: AdverseReactionDialogFormValues = {
	severity: "MODERATE",
	reactionSummary: "",
	addToAllergyList: true,
	notes: "",
};

export function useAdverseReactionDialog() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { capabilities, adverseReactionTarget, closeAdverseReactionDialog } =
		useEncounterTabSafetyContext();
	const mutation = useReportVaccineAdverseReactionMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter } = merged.detail;
	const open = adverseReactionTarget !== null;

	const form = useAppForm({
		defaultValues: INITIAL_VALUES,
		validators: {
			onSubmit: adverseReactionDialogFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (
				!adverseReactionTarget ||
				!capabilities.canReportAdverseReactionNow ||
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
						recordId: adverseReactionTarget.recordId,
						severity: value.severity,
						reactionSummary: value.reactionSummary.trim(),
						addToAllergyList: value.addToAllergyList,
						notes: value.notes.trim() || null,
					},
				});
				closeAdverseReactionDialog();
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถบันทึกอาการไม่พึงประสงค์ได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!open) return;
		setSubmitError(null);
		form.reset(INITIAL_VALUES);
	}, [form, open]);

	const handleOpenChange = (nextOpen: boolean) => {
		if (mutation.isPending && !nextOpen) return;
		if (!nextOpen) closeAdverseReactionDialog();
	};

	return {
		open,
		target: adverseReactionTarget,
		isClosedCase: capabilities.isClosed,
		encounterNumber: encounter.encounterNumber,
		form,
		severityOptions: ADVERSE_REACTION_SEVERITY_OPTIONS,
		isPending: mutation.isPending,
		submitError,
		clearSubmitError: () => setSubmitError(null),
		onOpenChange: handleOpenChange,
		closeDialog: closeAdverseReactionDialog,
	};
}
