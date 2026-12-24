import { useStore } from "@tanstack/react-form";
import { useEffect, useId, useMemo, useState } from "react";
import { useCreateTreatmentConsentMutation } from "#/client/caches/encounters/mutates/create-treatment-consent.mutate";
import { useUpdateTreatmentConsentMutation } from "#/client/caches/encounters/mutates/update-treatment-consent.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSurgeryContext } from "#/client/features/encounters/contexts/encounter-tab-surgery.context";
import { focusFirstInvalidFormControl } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import {
	COST_ESTIMATE_STATUS_META,
	formatSurgeryPriceRangeLabel,
	readConsentEvidenceFile,
} from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import { useEncounterSheetDiscardGuard } from "#/client/features/encounters/hooks/use-encounter-sheet-discard-guard";
import type {
	ConsentEvidenceDraft,
	TreatmentConsentSheetFormValues,
} from "#/client/features/encounters/models/encounters-surgery-forms.model";
import { treatmentConsentSheetFormSchema } from "#/client/features/encounters/models/encounters-surgery-forms.model";
import type {
	AppFormRadioGroupOption,
	AppFormSelectOption,
} from "#/client/shared/components/app-form";
import { useAppForm } from "#/client/shared/components/app-form";
import { buildSampleConsentSignaturePngDataUrl } from "#/shared/helpers/sample-diagnostic-media.helper";

export function useTreatmentConsentSheet() {
	const formId = useId();
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { capabilities, estimates, consentSheetTarget, closeConsentSheet } =
		useEncounterTabSurgeryContext();

	const createMutation = useCreateTreatmentConsentMutation();
	const updateMutation = useUpdateTreatmentConsentMutation();
	const isSubmitting = createMutation.isPending || updateMutation.isPending;

	const [evidenceDraft, setEvidenceDraft] =
		useState<ConsentEvidenceDraft | null>(null);
	const [evidenceChanged, setEvidenceChanged] = useState(false);
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter } = merged.detail;
	const actor = resolveEncounterSafetyActor({
		currentStaff,
		permissions,
		fallbackVetId: encounter.veterinarianId,
	});

	const isEditMode = consentSheetTarget?.mode === "edit";
	const isEvidenceOnlyMode =
		isEditMode &&
		!capabilities.canManageConsents &&
		capabilities.canAttachConsentEvidence;

	const selectableEstimateOptions = useMemo<readonly AppFormSelectOption[]>(
		() => [
			{ value: "NONE", label: "ไม่เชื่อมใบประเมิน (หัตถการเฉพาะหรือฉุกเฉิน)" },
			...estimates
				.filter(
					(item) =>
						item.estimateStatus !== "DECLINED" &&
						item.estimateStatus !== "EXPIRED",
				)
				.map((item) => ({
					value: String(item.costEstimateId),
					label: `${item.estimateNumber} · ${formatSurgeryPriceRangeLabel(item.estimatedMinTotal, item.estimatedMaxTotal)} (${COST_ESTIMATE_STATUS_META[item.estimateStatus].label})`,
				})),
		],
		[estimates],
	);

	const decisionOptions = useMemo<
		readonly AppFormRadioGroupOption<"GRANTED" | "DECLINED">[]
	>(
		() => [
			{
				value: "GRANTED",
				label: "ยินยอมให้ดำเนินการรักษาและวางยาสลบ",
				description: "เจ้าของรับทราบความเสี่ยงและลงนามอนุญาตให้ทำหัตถการ",
			},
			{
				value: "DECLINED",
				label: "ไม่ยินยอม / ปฏิเสธการทำหัตถการ",
				description: "บันทึกไว้เป็นหลักฐานว่าเจ้าของตัดสินใจชะลอหรือปฏิเสธ",
			},
		],
		[],
	);

	const relationshipOptions = useMemo<readonly AppFormSelectOption[]>(
		() => [
			{ value: "OWNER", label: "เจ้าของสัตว์เลี้ยง" },
			{ value: "AUTHORIZED_PROXY", label: "ผู้ได้รับมอบหมายจากเจ้าของ" },
		],
		[],
	);

	const form = useAppForm({
		defaultValues: {
			costEstimateId: "NONE",
			procedureSummary: "",
			risksExplained: "",
			decision: "GRANTED",
			signedByName: encounter.ownerName,
			relationshipToPet: "OWNER",
		} as TreatmentConsentSheetFormValues,
		validators: {
			onSubmit: treatmentConsentSheetFormSchema,
		},
		onSubmitInvalid: () => {
			focusFirstInvalidFormControl();
		},
		onSubmit: async ({ value }) => {
			if (isSubmitting || !consentSheetTarget) return;
			setSubmitError(null);

			const parsedEstimateId =
				value.costEstimateId !== "NONE" ? Number(value.costEstimateId) : null;

			try {
				if (consentSheetTarget.mode === "edit" && consentSheetTarget.consent) {
					if (isEvidenceOnlyMode) {
						await updateMutation.mutateAsync({
							encounterId: encounter.encounterId,
							actorStaffId: actor.actorStaffId,
							actorRole: actor.actorRole,
							treatmentConsentId: consentSheetTarget.consent.treatmentConsentId,
							signatureFileName: evidenceDraft?.fileName ?? null,
							signatureMimeType: evidenceDraft?.mimeType ?? null,
							signatureFileUrl: evidenceDraft?.fileUrl ?? null,
						});
					} else {
						await updateMutation.mutateAsync({
							encounterId: encounter.encounterId,
							actorStaffId: actor.actorStaffId,
							actorRole: actor.actorRole,
							treatmentConsentId: consentSheetTarget.consent.treatmentConsentId,
							costEstimateId: parsedEstimateId,
							procedureSummary: value.procedureSummary.trim(),
							risksExplained: value.risksExplained.trim(),
							isGranted: value.decision === "GRANTED",
							signedByName: value.signedByName.trim(),
							relationshipToPet: value.relationshipToPet,
							signatureFileName: evidenceDraft?.fileName ?? null,
							signatureMimeType: evidenceDraft?.mimeType ?? null,
							signatureFileUrl: evidenceDraft?.fileUrl ?? null,
						});
					}
				} else {
					await createMutation.mutateAsync({
						encounterId: encounter.encounterId,
						actorStaffId: actor.actorStaffId,
						actorRole: actor.actorRole,
						costEstimateId: parsedEstimateId,
						procedureSummary: value.procedureSummary.trim(),
						risksExplained: value.risksExplained.trim(),
						isGranted: value.decision === "GRANTED",
						signedByName: value.signedByName.trim(),
						relationshipToPet: value.relationshipToPet,
						signatureFileName: evidenceDraft?.fileName ?? null,
						signatureMimeType: evidenceDraft?.mimeType ?? null,
						signatureFileUrl: evidenceDraft?.fileUrl ?? null,
					});
				}
				closeConsentSheet();
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถบันทึกใบยินยอมได้ กรุณาตรวจสอบข้อมูลอีกครั้ง",
				);
			}
		},
	});

	const isFormDirty = useStore(form.store, (state) => state.isDirty);

	useEffect(() => {
		if (!consentSheetTarget) return;
		setSubmitError(null);
		setEvidenceChanged(false);

		if (consentSheetTarget.mode === "edit" && consentSheetTarget.consent) {
			const existing = consentSheetTarget.consent;
			form.reset({
				costEstimateId:
					existing.costEstimateId !== null
						? String(existing.costEstimateId)
						: "NONE",
				procedureSummary: existing.procedureSummary,
				risksExplained: existing.risksExplained,
				decision: existing.isGranted ? "GRANTED" : "DECLINED",
				signedByName: existing.signedByName,
				relationshipToPet: existing.relationshipToPet,
			});
			setEvidenceDraft(
				existing.signatureFileUrl && existing.signatureMimeType
					? {
							fileName:
								existing.signatureFileName ??
								`${existing.consentNumber}-evidence`,
							mimeType: existing.signatureMimeType,
							fileUrl: existing.signatureFileUrl,
						}
					: null,
			);
			return;
		}

		const linkedEstId =
			consentSheetTarget.defaultEstimateId ??
			estimates.find((item) => item.estimateStatus === "ACCEPTED")
				?.costEstimateId ??
			null;

		form.reset({
			costEstimateId: linkedEstId !== null ? String(linkedEstId) : "NONE",
			procedureSummary: encounter.chiefComplaint?.trim() || "",
			risksExplained:
				"อธิบายความเสี่ยงของการวางยาสลบ การผ่าตัด ภาวะเลือดออกหรือติดเชื้อ และแนวทางดูแลหลังทำหัตถการแล้ว",
			decision: "GRANTED",
			signedByName: encounter.ownerName,
			relationshipToPet: "OWNER",
		});
		setEvidenceDraft(null);
	}, [
		consentSheetTarget,
		encounter.chiefComplaint,
		encounter.ownerName,
		estimates,
		form,
	]);

	const handleFileSelected = async (file: File | null) => {
		if (!file) return;
		setSubmitError(null);
		try {
			const draft = await readConsentEvidenceFile(file);
			setEvidenceDraft(draft);
			setEvidenceChanged(true);
		} catch (error) {
			setSubmitError(
				error instanceof Error ? error.message : "ไฟล์หลักฐานไม่ถูกต้อง",
			);
		}
	};

	const attachSampleSignature = () => {
		setSubmitError(null);
		setEvidenceDraft({
			fileName: `consent-signature-${encounter.petCode.toLowerCase()}.png`,
			mimeType: "image/png",
			fileUrl: buildSampleConsentSignaturePngDataUrl(),
		});
		setEvidenceChanged(true);
	};

	const clearEvidence = () => {
		setEvidenceDraft(null);
		setEvidenceChanged(true);
	};

	const discardGuard = useEncounterSheetDiscardGuard({
		isDirty: isFormDirty || evidenceChanged,
		isSubmitting,
		onClose: closeConsentSheet,
	});

	return {
		open: Boolean(consentSheetTarget),
		isEditMode,
		isEvidenceOnlyMode,
		consentNumber: consentSheetTarget?.consent?.consentNumber ?? null,
		formId,
		form,
		encounter,
		selectableEstimateOptions,
		decisionOptions,
		relationshipOptions,
		evidenceDraft,
		submitError,
		isSubmitting,
		handleFileSelected,
		attachSampleSignature,
		clearEvidence,
		...discardGuard,
	};
}
