import { useStore } from "@tanstack/react-form";
import { useCallback, useEffect, useState } from "react";
import { focusFirstInvalidFormControl } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import { useEncounterSheetDiscardGuard } from "#/client/features/encounters/hooks/use-encounter-sheet-discard-guard";
import { useAppForm } from "#/client/shared/components/app-form";
import { useEncounterDetailContext } from "../contexts/encounter-detail.context";
import { useEncounterDetailOverlayContext } from "../contexts/encounter-detail-overlay.context";
import {
	buildRecordVitalSignPayloadFromForm,
	INITIAL_VITAL_SIGN_FORM_VALUES,
	MUCOUS_MEMBRANE_TOGGLE_OPTIONS,
	MUCOUS_MEMBRANE_UNSET_VALUE,
	VITAL_SIGN_NOTES_PRESETS,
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
			try {
				await recordVitalSign(payload);
				form.reset(INITIAL_VITAL_SIGN_FORM_VALUES);
				setRecordVitalSignOpen(false);
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถบันทึกสัญญาณชีพได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
		onSubmitInvalid: ({ value }) => {
			const result = vitalSignFormSchema.safeParse(value);
			if (!result.success) {
				const rootIssue = result.error.issues.find(
					(issue) => issue.path.length === 0,
				);
				if (rootIssue) {
					setSubmitError(rootIssue.message);
					focusFirstInvalidFormControl();
					return;
				}
			}
			setSubmitError(null);
			focusFirstInvalidFormControl();
		},
	});

	useEffect(() => {
		if (!recordVitalSignOpen) return;
		setSubmitError(null);
		form.reset(INITIAL_VITAL_SIGN_FORM_VALUES);
	}, [form, recordVitalSignOpen]);

	const isDirty = useStore(form.store, (state) => state.isDirty);

	const handleClose = useCallback(() => {
		setRecordVitalSignOpen(false);
	}, [setRecordVitalSignOpen]);

	const {
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		handleSheetOpenChange,
		requestClose,
		confirmDiscardAndClose,
	} = useEncounterSheetDiscardGuard({
		isDirty,
		isSubmitting: isRecordingVitalSign,
		onClose: handleClose,
	});

	return {
		formId: "record-vital-sign-form",
		form,
		open: recordVitalSignOpen,
		onOpenChange: handleSheetOpenChange,
		requestClose,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
		petName: encounter.petName,
		petCode: encounter.petCode,
		canRecordVitalSign,
		mucousMembraneOptions: MUCOUS_MEMBRANE_TOGGLE_OPTIONS,
		mucousMembraneUnsetValue: MUCOUS_MEMBRANE_UNSET_VALUE,
		vitalSignNotesPresets: VITAL_SIGN_NOTES_PRESETS,
		isSubmitting: isRecordingVitalSign,
		submitError,
		clearSubmitError: () => setSubmitError(null),
	};
}
