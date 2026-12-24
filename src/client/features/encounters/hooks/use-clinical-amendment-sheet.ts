import { useStore } from "@tanstack/react-form";
import { useEffect, useId, useMemo, useState } from "react";
import { useCreateClinicalAmendmentMutation } from "#/client/caches/encounters/mutates/create-clinical-amendment.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabDocumentsContext } from "#/client/features/encounters/contexts/encounter-tab-documents.context";
import { focusFirstInvalidFormControl } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { useEncounterSheetDiscardGuard } from "#/client/features/encounters/hooks/use-encounter-sheet-discard-guard";
import type { ClinicalAmendmentSheetFormValues } from "#/client/features/encounters/models/encounters-documents-forms.model";
import {
	AMENDMENT_TARGET_SECTION_LABELS,
	AMENDMENT_TARGET_SECTION_ORDER,
	CLINICAL_AMENDMENT_REASON_PRESETS,
	clinicalAmendmentSheetFormSchema,
} from "#/client/features/encounters/models/encounters-documents-forms.model";
import type { AppFormSelectOption } from "#/client/shared/components/app-form";
import { useAppForm } from "#/client/shared/components/app-form";

export function useClinicalAmendmentSheet() {
	const formId = useId();
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { amendmentSheetOpen, closeAmendmentSheet } =
		useEncounterTabDocumentsContext();

	const createMutation = useCreateClinicalAmendmentMutation();
	const isSubmitting = createMutation.isPending;

	const [submitError, setSubmitError] = useState<string | null>(null);
	const { encounter } = merged.detail;
	const actor = resolveEncounterSafetyActor({
		currentStaff,
		permissions,
		fallbackVetId: encounter.veterinarianId,
	});

	const targetSectionOptions = useMemo<readonly AppFormSelectOption[]>(
		() =>
			AMENDMENT_TARGET_SECTION_ORDER.map((sectionValue) => ({
				value: sectionValue,
				label: AMENDMENT_TARGET_SECTION_LABELS[sectionValue],
			})),
		[],
	);

	const form = useAppForm({
		defaultValues: {
			targetSection: "CLINICAL_NOTE",
			amendmentReason: "",
			amendmentContent: "",
		} as ClinicalAmendmentSheetFormValues,
		validators: {
			onSubmit: clinicalAmendmentSheetFormSchema,
		},
		onSubmitInvalid: () => {
			focusFirstInvalidFormControl();
		},
		onSubmit: async ({ value }) => {
			if (isSubmitting) return;
			setSubmitError(null);

			try {
				await createMutation.mutateAsync({
					encounterId: encounter.encounterId,
					actorStaffId: actor.actorStaffId,
					actorRole: actor.actorRole,
					targetSection: value.targetSection,
					amendmentReason: value.amendmentReason.trim(),
					amendmentContent: value.amendmentContent.trim(),
				});
				closeAmendmentSheet();
			} catch (err) {
				setSubmitError(
					err instanceof Error
						? err.message
						: "ไม่สามารถบันทึกแก้ไขเพิ่มเติมได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!amendmentSheetOpen) return;
		setSubmitError(null);
		form.reset({
			targetSection: "CLINICAL_NOTE",
			amendmentReason: "",
			amendmentContent: "",
		});
	}, [amendmentSheetOpen, form]);

	const isDirty = useStore(form.store, (state) => state.isDirty);

	const discardGuard = useEncounterSheetDiscardGuard({
		isDirty,
		isSubmitting,
		onClose: closeAmendmentSheet,
	});

	const applyReasonPreset = (preset: string) => {
		form.setFieldValue("amendmentReason", preset);
	};

	return {
		open: amendmentSheetOpen,
		formId,
		form,
		encounter,
		targetSectionOptions,
		reasonPresets: CLINICAL_AMENDMENT_REASON_PRESETS,
		applyReasonPreset,
		isSubmitting,
		submitError,
		...discardGuard,
	};
}
