import { useStore } from "@tanstack/react-form";
import { useCallback, useEffect, useState } from "react";
import { useCreateEncounterPetAllergyMutation } from "#/client/caches/encounters/mutates/create-encounter-pet-allergy.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";
import { focusFirstInvalidFormControl } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { useEncounterSheetDiscardGuard } from "#/client/features/encounters/hooks/use-encounter-sheet-discard-guard";
import {
	ALLERGY_COMMON_NAME_PRESETS,
	ALLERGY_COMMON_REACTION_PRESETS,
	ALLERGY_SEVERITY_OPTIONS,
	ALLERGY_TYPE_OPTIONS,
	ALLERGY_VERIFICATION_CREATE_OPTIONS,
	allergyRecordFormSchema,
	buildInitialAllergyRecordFormValues,
	CLINICAL_DATA_SOURCE_OPTIONS,
	VET_ASSISTANT_DATA_SOURCE_OPTIONS,
} from "#/client/features/encounters/models/encounters-safety-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";

export function useAllergyRecordSheet() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const {
		capabilities,
		allergySheetOpen,
		allergySheetPrefill,
		setAllergySheetOpen,
	} = useEncounterTabSafetyContext();
	const mutation = useCreateEncounterPetAllergyMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter } = merged.detail;
	const todayIso = getTodayBangkokIsoDate();
	const canChooseConfirmed = permissions.canConfirmSafety;

	const form = useAppForm({
		defaultValues: buildInitialAllergyRecordFormValues({
			todayIso,
			canConfirmSafety: canChooseConfirmed,
		}),
		validators: {
			onSubmit: allergyRecordFormSchema,
		},
		onSubmitInvalid: () => {
			focusFirstInvalidFormControl();
		},
		onSubmit: async ({ value }) => {
			if (!capabilities.canAddSafetyItem || mutation.isPending) return;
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
						allergyType: value.allergyType,
						allergenName: value.allergenName.trim(),
						relatedProductName: value.relatedProductName.trim() || null,
						reactionDescription: value.reactionDescription.trim(),
						severity: value.severity,
						dataSource: canChooseConfirmed
							? value.dataSource
							: value.dataSource === "EXTERNAL_RECORD"
								? "EXTERNAL_RECORD"
								: "OWNER_REPORTED",
						verificationStatus: canChooseConfirmed
							? value.verificationStatus
							: "SUSPECTED",
						identifiedDate: value.identifiedDate.trim() || todayIso,
						notes: value.notes.trim() || null,
						encounterCode: encounter.encounterNumber,
					},
				});
				setAllergySheetOpen(false);
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถบันทึกประวัติการแพ้ได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!allergySheetOpen) return;
		setSubmitError(null);
		form.reset(
			buildInitialAllergyRecordFormValues({
				todayIso,
				canConfirmSafety: canChooseConfirmed,
				allergenName: allergySheetPrefill?.allergenName,
				reactionDescription: allergySheetPrefill?.reactionDescription,
			}),
		);
	}, [
		allergySheetOpen,
		allergySheetPrefill,
		canChooseConfirmed,
		form,
		todayIso,
	]);

	const isDirty = useStore(form.store, (state) => state.isDirty);

	const handleClose = useCallback(() => {
		setAllergySheetOpen(false);
	}, [setAllergySheetOpen]);

	const {
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		handleSheetOpenChange,
		requestClose,
		confirmDiscardAndClose,
	} = useEncounterSheetDiscardGuard({
		isDirty,
		isSubmitting: mutation.isPending,
		onClose: handleClose,
	});

	return {
		formId: "allergy-record-form",
		form,
		open: allergySheetOpen,
		onOpenChange: handleSheetOpenChange,
		requestClose,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
		petName: encounter.petName,
		petCode: encounter.petCode,
		canChooseConfirmed,
		hasIntakePrefill: Boolean(allergySheetPrefill),
		allergyTypeOptions: ALLERGY_TYPE_OPTIONS,
		severityOptions: ALLERGY_SEVERITY_OPTIONS,
		commonAllergenPresets: ALLERGY_COMMON_NAME_PRESETS,
		commonReactionPresets: ALLERGY_COMMON_REACTION_PRESETS,
		dataSourceOptions: canChooseConfirmed
			? CLINICAL_DATA_SOURCE_OPTIONS
			: VET_ASSISTANT_DATA_SOURCE_OPTIONS,
		verificationOptions: ALLERGY_VERIFICATION_CREATE_OPTIONS,
		isSubmitting: mutation.isPending,
		submitError,
		clearSubmitError: () => setSubmitError(null),
	};
}
