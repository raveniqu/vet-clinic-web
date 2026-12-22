import { useState } from "react";
import { useAppForm } from "#/client/shared/components/app-form";
import { useEncounterDetailContext } from "../contexts/encounter-detail.context";
import { useEncounterDetailOverlayContext } from "../contexts/encounter-detail-overlay.context";
import {
	buildRecordVitalSignPayloadFromForm,
	INITIAL_VITAL_SIGN_FORM_VALUES,
	vitalSignFormSchema,
} from "../models/encounters-forms.model";

export function useRecordVitalSignSheet() {
	const {
		merged,
		permissions,
		currentStaff,
		recordVitalSign,
		isRecordingVitalSign,
	} = useEncounterDetailContext();
	const { recordVitalSignOpen, setRecordVitalSignOpen } =
		useEncounterDetailOverlayContext();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter } = merged.detail;
	const isTerminal =
		encounter.encounterStatus === "CLOSED" ||
		encounter.encounterStatus === "CANCELLED";
	const canRecordVitalSign =
		permissions.canRecordVitalsAndIntake && !isTerminal;
	const recordedByStaffId = currentStaff?.staffId ?? encounter.veterinarianId;

	const form = useAppForm({
		defaultValues: INITIAL_VITAL_SIGN_FORM_VALUES,
		validators: {
			onSubmit: vitalSignFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (!canRecordVitalSign || isRecordingVitalSign) return;
			setSubmitError(null);
			const payload = buildRecordVitalSignPayloadFromForm({
				values: value,
				encounterId: encounter.encounterId,
				recordedByStaffId,
			});
			await recordVitalSign(payload);
			form.reset(INITIAL_VITAL_SIGN_FORM_VALUES);
			setRecordVitalSignOpen(false);
		},
		onSubmitInvalid: ({ value }) => {
			const result = vitalSignFormSchema.safeParse(value);
			if (!result.success) {
				const rootIssue = result.error.issues.find(
					(issue) => issue.path.length === 0,
				);
				if (rootIssue) {
					setSubmitError(rootIssue.message);
					return;
				}
			}
			setSubmitError(null);
		},
	});

	const handleOpenChange = (open: boolean) => {
		if (!open && isRecordingVitalSign) return;
		if (open) {
			setSubmitError(null);
			form.reset(INITIAL_VITAL_SIGN_FORM_VALUES);
		}
		setRecordVitalSignOpen(open);
	};

	return {
		formId: "record-vital-sign-form",
		form,
		open: recordVitalSignOpen,
		onOpenChange: handleOpenChange,
		petName: encounter.petName,
		petCode: encounter.petCode,
		canRecordVitalSign,
		isSubmitting: isRecordingVitalSign,
		submitError,
		clearSubmitError: () => setSubmitError(null),
	};
}
