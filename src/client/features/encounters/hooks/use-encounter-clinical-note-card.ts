import { useEffect, useMemo, useRef, useState } from "react";
import { useAppForm } from "#/client/shared/components/app-form";
import { useEncounterDetailContext } from "../contexts/encounter-detail.context";
import { formatEncounterStartedLabel } from "../helpers/encounter-detail-labels.helper";
import type {
	ClinicalNoteFormValues,
	ClinicalNotePreset,
} from "../models/encounters-forms.model";
import {
	CLINICAL_NOTE_PRESETS_BY_TYPE,
	clinicalNoteFormSchema,
} from "../models/encounters-forms.model";
import { ENCOUNTER_TYPE_LABEL_MAP } from "../models/encounters-table.model";

function mergePresetFieldText(
	currentText: string,
	presetText: string | undefined,
): string {
	if (!presetText) return currentText;
	const trimmedCurrent = currentText.trim();
	const trimmedPreset = presetText.trim();
	if (trimmedCurrent.length === 0) return trimmedPreset;
	if (trimmedCurrent.includes(trimmedPreset)) return currentText;
	return `${trimmedCurrent}\n${trimmedPreset}`;
}

export function useEncounterClinicalNoteCard() {
	const {
		merged,
		permissions,
		currentStaff,
		saveClinicalNote,
		isSavingClinicalNote,
	} = useEncounterDetailContext();
	const [appliedPresetLabel, setAppliedPresetLabel] = useState<string | null>(
		null,
	);

	const { encounter, clinicalNote, dischargeInstructions } = merged.detail;
	const isTerminal =
		encounter.encounterStatus === "CLOSED" ||
		encounter.encounterStatus === "CANCELLED";
	const isSigned = clinicalNote.isSigned;
	const canEditIntakeFields =
		permissions.canRecordVitalsAndIntake && !isTerminal && !isSigned;
	const canEditVetAssessmentFields =
		permissions.canCloseEncounter && !isTerminal && !isSigned;
	const updatedByStaffId = currentStaff?.staffId ?? encounter.veterinarianId;

	const initialValues = useMemo<ClinicalNoteFormValues>(
		() => ({
			chiefComplaint: encounter.chiefComplaint ?? "",
			subjective: clinicalNote.subjective ?? "",
			objective: clinicalNote.objective ?? "",
			assessment: clinicalNote.assessment ?? "",
			plan: clinicalNote.plan ?? "",
			dischargeInstructions: dischargeInstructions ?? "",
		}),
		[
			clinicalNote.assessment,
			clinicalNote.objective,
			clinicalNote.plan,
			clinicalNote.subjective,
			dischargeInstructions,
			encounter.chiefComplaint,
		],
	);

	const form = useAppForm({
		defaultValues: initialValues,
		validators: {
			onSubmit: clinicalNoteFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (!canEditIntakeFields || isSavingClinicalNote) return;
			await saveClinicalNote({
				encounterId: encounter.encounterId,
				chiefComplaint: value.chiefComplaint.trim() || null,
				subjective: value.subjective.trim() || null,
				objective: canEditVetAssessmentFields
					? value.objective.trim() || null
					: clinicalNote.objective,
				assessment: canEditVetAssessmentFields
					? value.assessment.trim() || null
					: clinicalNote.assessment,
				plan: canEditVetAssessmentFields
					? value.plan.trim() || null
					: clinicalNote.plan,
				dischargeInstructions: canEditVetAssessmentFields
					? value.dischargeInstructions.trim() || null
					: (dischargeInstructions ?? null),
				updatedByStaffId,
			});
			setAppliedPresetLabel(null);
		},
	});

	const syncSignature = `${encounter.encounterId}:${clinicalNote.updatedAt}:${encounter.chiefComplaint ?? ""}:${dischargeInstructions ?? ""}`;
	const lastSyncSignatureRef = useRef<string>(syncSignature);

	useEffect(() => {
		if (lastSyncSignatureRef.current !== syncSignature) {
			lastSyncSignatureRef.current = syncSignature;
			setAppliedPresetLabel(null);
			form.reset(initialValues);
		}
	}, [form, initialValues, syncSignature]);

	const presets = useMemo(
		() => CLINICAL_NOTE_PRESETS_BY_TYPE[encounter.encounterType] ?? [],
		[encounter.encounterType],
	);

	const applyPreset = (preset: ClinicalNotePreset) => {
		if (!canEditVetAssessmentFields) return;
		const current = form.state.values;
		if (preset.subjective) {
			form.setFieldValue(
				"subjective",
				mergePresetFieldText(current.subjective, preset.subjective),
			);
		}
		if (preset.objective) {
			form.setFieldValue(
				"objective",
				mergePresetFieldText(current.objective, preset.objective),
			);
		}
		if (preset.assessment) {
			form.setFieldValue(
				"assessment",
				mergePresetFieldText(current.assessment, preset.assessment),
			);
		}
		if (preset.plan) {
			form.setFieldValue(
				"plan",
				mergePresetFieldText(current.plan, preset.plan),
			);
		}
		if (preset.dischargeInstructions) {
			form.setFieldValue(
				"dischargeInstructions",
				mergePresetFieldText(
					current.dischargeInstructions,
					preset.dischargeInstructions,
				),
			);
		}
		setAppliedPresetLabel(preset.label);
	};

	const submitButtonLabel = canEditVetAssessmentFields
		? "บันทึกร่างเวชระเบียน"
		: "บันทึกอาการแรกรับ";

	return {
		form,
		encounterTypeLabel: ENCOUNTER_TYPE_LABEL_MAP[encounter.encounterType],
		isTerminal,
		isSigned,
		signedByName: clinicalNote.signedByName,
		signedAtLabel: clinicalNote.signedAt
			? formatEncounterStartedLabel(clinicalNote.signedAt)
			: null,
		updatedAtLabel: clinicalNote.updatedAt
			? formatEncounterStartedLabel(clinicalNote.updatedAt)
			: null,
		canEditIntakeFields,
		canEditVetAssessmentFields,
		isSavingClinicalNote,
		submitButtonLabel,
		presets,
		appliedPresetLabel,
		applyPreset,
	};
}
