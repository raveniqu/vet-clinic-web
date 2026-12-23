import { useStore } from "@tanstack/react-form";
import { useCallback, useEffect, useState } from "react";
import { useCreateEncounterMedicalAlertMutation } from "#/client/caches/encounters/mutates/create-encounter-medical-alert.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";
import { focusFirstInvalidFormControl } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { useEncounterSheetDiscardGuard } from "#/client/features/encounters/hooks/use-encounter-sheet-discard-guard";
import {
	buildInitialMedicalAlertFormValues,
	MEDICAL_ALERT_CATEGORY_OPTIONS,
	MEDICAL_ALERT_SEVERITY_OPTIONS,
	MEDICAL_ALERT_TITLE_PRESETS,
	medicalAlertFormSchema,
} from "#/client/features/encounters/models/encounters-safety-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";

export function useMedicalAlertSheet() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { capabilities, medicalAlertSheetOpen, setMedicalAlertSheetOpen } =
		useEncounterTabSafetyContext();
	const mutation = useCreateEncounterMedicalAlertMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter } = merged.detail;
	const todayIso = getTodayBangkokIsoDate();

	const form = useAppForm({
		defaultValues: buildInitialMedicalAlertFormValues(todayIso),
		validators: {
			onSubmit: medicalAlertFormSchema,
		},
		onSubmitInvalid: () => {
			focusFirstInvalidFormControl();
		},
		onSubmit: async ({ value }) => {
			if (!capabilities.canManageMedicalAlerts || mutation.isPending) return;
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
						category: value.category,
						title: value.title.trim(),
						description: value.description.trim(),
						severity: value.severity,
						effectiveFrom: value.effectiveFrom,
						encounterCode: encounter.encounterNumber,
					},
				});
				setMedicalAlertSheetOpen(false);
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถเพิ่มข้อควรระวังทางการแพทย์ได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!medicalAlertSheetOpen) return;
		setSubmitError(null);
		form.reset(buildInitialMedicalAlertFormValues(todayIso));
	}, [form, medicalAlertSheetOpen, todayIso]);

	const isDirty = useStore(form.store, (state) => state.isDirty);

	const handleClose = useCallback(() => {
		setMedicalAlertSheetOpen(false);
	}, [setMedicalAlertSheetOpen]);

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
		formId: "medical-alert-form",
		form,
		open: medicalAlertSheetOpen,
		onOpenChange: handleSheetOpenChange,
		requestClose,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
		petName: encounter.petName,
		petCode: encounter.petCode,
		categoryOptions: MEDICAL_ALERT_CATEGORY_OPTIONS,
		severityOptions: MEDICAL_ALERT_SEVERITY_OPTIONS,
		titlePresets: MEDICAL_ALERT_TITLE_PRESETS,
		isSubmitting: mutation.isPending,
		submitError,
		clearSubmitError: () => setSubmitError(null),
	};
}
