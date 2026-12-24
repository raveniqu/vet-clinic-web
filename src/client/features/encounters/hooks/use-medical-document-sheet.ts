import { useStore } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useId, useMemo, useState } from "react";
import { getEmployeeRosterQuery } from "#/client/caches/employees/queries/get-employee-roster.query";
import { useCreateMedicalDocumentMutation } from "#/client/caches/encounters/mutates/create-medical-document.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabDocumentsContext } from "#/client/features/encounters/contexts/encounter-tab-documents.context";
import { buildMedicalDocumentDraft } from "#/client/features/encounters/helpers/encounter-tab-documents.helper";
import { focusFirstInvalidFormControl } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { useEncounterSheetDiscardGuard } from "#/client/features/encounters/hooks/use-encounter-sheet-discard-guard";
import type { MedicalDocumentSheetFormValues } from "#/client/features/encounters/models/encounters-documents-forms.model";
import {
	COMMON_REFERRAL_HOSPITALS,
	DOCUMENT_TYPE_DESCRIPTIONS,
	DOCUMENT_TYPE_ORDER,
	DOCUMENT_TYPE_TOGGLE_LABELS,
	medicalDocumentSheetFormSchema,
} from "#/client/features/encounters/models/encounters-documents-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";
import type { EncounterDocumentTypeDto } from "#/shared/schemas/encounters/encounter-enums.schema";

export function useMedicalDocumentSheet() {
	const formId = useId();
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { medicalDocumentSheetTarget, closeMedicalDocumentSheet } =
		useEncounterTabDocumentsContext();
	const rosterQuery = useQuery(getEmployeeRosterQuery());

	const createMutation = useCreateMedicalDocumentMutation();
	const isSubmitting = createMutation.isPending;

	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter } = merged.detail;
	const actor = resolveEncounterSafetyActor({
		currentStaff,
		permissions,
		fallbackVetId: encounter.veterinarianId,
	});

	const vetLicenseSnapshot = useMemo(() => {
		const licenses = rosterQuery.data?.vetLicenses ?? [];
		const matched = licenses.find(
			(item) =>
				item.employeeId === actor.actorStaffId &&
				item.licenseStatus === "ACTIVE",
		);
		if (matched) return matched.licenseNumber;
		const fallback = licenses.find((item) => item.licenseStatus === "ACTIVE");
		return fallback?.licenseNumber ?? null;
	}, [actor.actorStaffId, rosterQuery.data?.vetLicenses]);

	const documentTypeOptions = useMemo(
		() =>
			DOCUMENT_TYPE_ORDER.map((typeValue) => ({
				value: typeValue,
				label: DOCUMENT_TYPE_TOGGLE_LABELS[typeValue],
				description: DOCUMENT_TYPE_DESCRIPTIONS[typeValue],
			})),
		[],
	);

	const form = useAppForm({
		defaultValues: {
			documentType: "DISCHARGE_SUMMARY",
			referredHospitalName: "",
			title: "",
			contentSummary: "",
		} as MedicalDocumentSheetFormValues,
		validators: {
			onSubmit: medicalDocumentSheetFormSchema,
		},
		onSubmitInvalid: () => {
			focusFirstInvalidFormControl();
		},
		onSubmit: async ({ value }) => {
			if (isSubmitting || !medicalDocumentSheetTarget) return;
			setSubmitError(null);

			try {
				await createMutation.mutateAsync({
					encounterId: encounter.encounterId,
					actorStaffId: actor.actorStaffId,
					actorRole: actor.actorRole,
					documentType: value.documentType,
					title: value.title.trim(),
					contentSummary: value.contentSummary.trim(),
					referredHospitalName:
						value.documentType === "REFERRAL_LETTER"
							? value.referredHospitalName.trim() || null
							: null,
				});
				closeMedicalDocumentSheet();
			} catch (err) {
				setSubmitError(
					err instanceof Error
						? err.message
						: "ไม่สามารถออกเอกสารทางการแพทย์ได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	const selectedDocumentType = useStore(
		form.store,
		(state) => state.values.documentType,
	);
	const currentHospitalName = useStore(
		form.store,
		(state) => state.values.referredHospitalName,
	);
	const isDirty = useStore(form.store, (state) => state.isDirty);
	const isSummaryDirty = useStore(form.store, (state) =>
		Boolean(state.fieldMeta.contentSummary?.isDirty),
	);

	useEffect(() => {
		if (!medicalDocumentSheetTarget) return;
		setSubmitError(null);
		const draft = buildMedicalDocumentDraft({
			merged,
			documentType: medicalDocumentSheetTarget.presetDocumentType,
		});
		form.reset({
			documentType: medicalDocumentSheetTarget.presetDocumentType,
			referredHospitalName: "",
			title: draft.title,
			contentSummary: draft.contentSummary,
		});
	}, [form, medicalDocumentSheetTarget, merged]);

	const discardGuard = useEncounterSheetDiscardGuard({
		isDirty,
		isSubmitting,
		onClose: closeMedicalDocumentSheet,
	});

	const clearSubmitError = () => {
		if (submitError) {
			setSubmitError(null);
		}
	};

	const handleDocumentTypeChange = (nextType: EncounterDocumentTypeDto) => {
		clearSubmitError();
		if (isSummaryDirty) return;
		const draft = buildMedicalDocumentDraft({
			merged,
			documentType: nextType,
			referredHospitalName:
				nextType === "REFERRAL_LETTER" ? currentHospitalName : "",
		});
		form.setFieldValue("title", draft.title);
		form.setFieldValue("contentSummary", draft.contentSummary);
	};

	const selectReferralHospitalPreset = (hospitalName: string) => {
		clearSubmitError();
		form.setFieldValue("referredHospitalName", hospitalName);
		const draft = buildMedicalDocumentDraft({
			merged,
			documentType: selectedDocumentType,
			referredHospitalName: hospitalName,
		});
		form.setFieldValue("title", draft.title);
		form.setFieldValue("contentSummary", draft.contentSummary);
	};

	const recomposeFromEncounterData = () => {
		clearSubmitError();
		const draft = buildMedicalDocumentDraft({
			merged,
			documentType: selectedDocumentType,
			referredHospitalName: currentHospitalName,
		});
		form.setFieldValue("title", draft.title);
		form.setFieldValue("contentSummary", draft.contentSummary);
	};

	return {
		open: medicalDocumentSheetTarget !== null,
		formId,
		form,
		encounter,
		selectedDocumentType,
		documentTypeOptions,
		commonReferralHospitals: COMMON_REFERRAL_HOSPITALS,
		vetLicenseSnapshot,
		isSubmitting,
		submitError,
		clearSubmitError,
		handleDocumentTypeChange,
		selectReferralHospitalPreset,
		recomposeFromEncounterData,
		...discardGuard,
	};
}
