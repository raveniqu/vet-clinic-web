import { useEffect, useState } from "react";
import { useCreateEncounterMedicalAlertMutation } from "#/client/caches/encounters/mutates/create-encounter-medical-alert.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import {
	buildInitialMedicalAlertFormValues,
	MEDICAL_ALERT_CATEGORY_OPTIONS,
	MEDICAL_ALERT_SEVERITY_OPTIONS,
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

	const handleOpenChange = (open: boolean) => {
		if (!open && mutation.isPending) return;
		setMedicalAlertSheetOpen(open);
	};

	return {
		formId: "medical-alert-form",
		form,
		open: medicalAlertSheetOpen,
		onOpenChange: handleOpenChange,
		petName: encounter.petName,
		petCode: encounter.petCode,
		categoryOptions: MEDICAL_ALERT_CATEGORY_OPTIONS,
		severityOptions: MEDICAL_ALERT_SEVERITY_OPTIONS,
		isSubmitting: mutation.isPending,
		submitError,
		clearSubmitError: () => setSubmitError(null),
	};
}
