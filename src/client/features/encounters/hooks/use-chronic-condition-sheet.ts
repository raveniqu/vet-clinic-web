import { useStore } from "@tanstack/react-form";
import { useCallback, useEffect, useState } from "react";
import { useCreateEncounterChronicConditionMutation } from "#/client/caches/encounters/mutates/create-encounter-chronic-condition.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";
import { focusFirstInvalidFormControl } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { useEncounterSheetDiscardGuard } from "#/client/features/encounters/hooks/use-encounter-sheet-discard-guard";
import {
	buildInitialChronicConditionFormValues,
	CHRONIC_CONDITION_NAME_PRESETS,
	CLINICAL_DATA_SOURCE_OPTIONS,
	CONDITION_CREATE_STATUS_OPTIONS,
	CONDITION_SEVERITY_OPTIONS,
	chronicConditionFormSchema,
	VET_ASSISTANT_DATA_SOURCE_OPTIONS,
} from "#/client/features/encounters/models/encounters-safety-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";

export function useChronicConditionSheet() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const {
		capabilities,
		conditionSheetOpen,
		conditionSheetPrefill,
		setConditionSheetOpen,
	} = useEncounterTabSafetyContext();
	const mutation = useCreateEncounterChronicConditionMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter } = merged.detail;
	const todayIso = getTodayBangkokIsoDate();
	const canChooseConfirmedStatus = permissions.canConfirmSafety;

	const form = useAppForm({
		defaultValues: buildInitialChronicConditionFormValues({
			todayIso,
			canConfirmSafety: canChooseConfirmedStatus,
		}),
		validators: {
			onSubmit: chronicConditionFormSchema,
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
						conditionName: value.conditionName.trim(),
						severity: value.severity,
						conditionStatus: canChooseConfirmedStatus
							? value.conditionStatus
							: "SUSPECTED",
						dataSource: canChooseConfirmedStatus
							? value.dataSource
							: value.dataSource === "EXTERNAL_RECORD"
								? "EXTERNAL_RECORD"
								: "OWNER_REPORTED",
						diagnosedDate: value.diagnosedDate.trim() || todayIso,
						diagnosedByName: value.diagnosedByName.trim() || null,
						externalClinicName: value.externalClinicName.trim() || null,
						managementNotes: value.managementNotes.trim(),
						encounterCode: encounter.encounterNumber,
					},
				});
				setConditionSheetOpen(false);
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถบันทึกรายการโรคประจำตัวได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!conditionSheetOpen) return;
		setSubmitError(null);
		form.reset(
			buildInitialChronicConditionFormValues({
				todayIso,
				canConfirmSafety: canChooseConfirmedStatus,
				conditionName: conditionSheetPrefill?.conditionName,
				managementNotes: conditionSheetPrefill?.managementNotes,
			}),
		);
	}, [
		canChooseConfirmedStatus,
		conditionSheetOpen,
		conditionSheetPrefill,
		form,
		todayIso,
	]);

	const isDirty = useStore(form.store, (state) => state.isDirty);
	const activeDataSource = useStore(
		form.store,
		(state) => state.values.dataSource,
	);

	const handleClose = useCallback(() => {
		setConditionSheetOpen(false);
	}, [setConditionSheetOpen]);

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
		formId: "chronic-condition-form",
		form,
		open: conditionSheetOpen,
		onOpenChange: handleSheetOpenChange,
		requestClose,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
		petName: encounter.petName,
		petCode: encounter.petCode,
		canChooseConfirmedStatus,
		hasIntakePrefill: Boolean(conditionSheetPrefill),
		activeDataSource,
		conditionNamePresets: CHRONIC_CONDITION_NAME_PRESETS,
		severityOptions: CONDITION_SEVERITY_OPTIONS,
		statusOptions: CONDITION_CREATE_STATUS_OPTIONS,
		dataSourceOptions: canChooseConfirmedStatus
			? CLINICAL_DATA_SOURCE_OPTIONS
			: VET_ASSISTANT_DATA_SOURCE_OPTIONS,
		isSubmitting: mutation.isPending,
		submitError,
		clearSubmitError: () => setSubmitError(null),
	};
}
