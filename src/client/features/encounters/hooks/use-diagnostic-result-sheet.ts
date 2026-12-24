import { useStore } from "@tanstack/react-form";
import { useEffect, useRef, useState } from "react";
import { useSaveDiagnosticOrderResultsMutation } from "#/client/caches/encounters/mutates/save-diagnostic-order-results.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabDiagnosticsContext } from "#/client/features/encounters/contexts/encounter-tab-diagnostics.context";
import {
	buildInitialDiagnosticAttachmentDrafts,
	buildInitialDiagnosticResultRows,
	canEditDiagnosticOrderResults,
	canReviewDiagnosticOrder,
	DIAGNOSTIC_ABNORMAL_FLAG_META,
	DIAGNOSTIC_EXECUTION_MODE_META,
	DIAGNOSTIC_TYPE_LABELS,
	formatAttachmentFileSizeLabel,
	isImagingDiagnosticType,
	readLocalDiagnosticAttachmentFile,
} from "#/client/features/encounters/helpers/encounter-tab-diagnostics.helper";
import { focusFirstInvalidFormControl } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { useEncounterSheetDiscardGuard } from "#/client/features/encounters/hooks/use-encounter-sheet-discard-guard";
import type {
	DiagnosticAttachmentDraftValues,
	DiagnosticResultFormValues,
} from "#/client/features/encounters/models/encounters-diagnostics-forms.model";
import {
	createEmptyCustomDiagnosticResultRow,
	diagnosticResultFormSchema,
} from "#/client/features/encounters/models/encounters-diagnostics-forms.model";
import type { AppFormSelectOption } from "#/client/shared/components/app-form";
import { useAppForm } from "#/client/shared/components/app-form";
import type { DiagnosticAbnormalFlagDto } from "#/shared/schemas/encounters/encounter-enums.schema";

const ABNORMAL_FLAG_OPTIONS: readonly AppFormSelectOption[] = (
	[
		"NORMAL",
		"LOW",
		"HIGH",
		"ABNORMAL",
		"CRITICAL",
	] as DiagnosticAbnormalFlagDto[]
).map((flag) => ({
	value: flag,
	label: DIAGNOSTIC_ABNORMAL_FLAG_META[flag].label,
}));

export function useDiagnosticResultSheet() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const {
		capabilities,
		resultTargetOrder,
		closeResultSheet,
		openPreviewAttachment,
	} = useEncounterTabDiagnosticsContext();
	const mutation = useSaveDiagnosticOrderResultsMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);
	const [attachmentError, setAttachmentError] = useState<string | null>(null);
	const [isReadingFiles, setIsReadingFiles] = useState(false);
	const reviewIntentRef = useRef(false);
	const seqRef = useRef(1);
	const fileInputRef = useRef<HTMLInputElement | null>(null);

	const { encounter } = merged.detail;

	const nextLocalKey = () => {
		const seq = seqRef.current;
		seqRef.current += 1;
		return `diag-draft-${seq}`;
	};

	const canEditOrder = resultTargetOrder
		? canEditDiagnosticOrderResults({
				orderStatus: resultTargetOrder.orderStatus,
				capabilities,
			})
		: false;

	const canFinalizeReview = resultTargetOrder
		? canReviewDiagnosticOrder({
				orderStatus: resultTargetOrder.orderStatus,
				capabilities,
			})
		: false;

	const form = useAppForm({
		defaultValues: {
			results: [],
			attachments: [],
			summaryNotes: "",
		} as DiagnosticResultFormValues,
		validators: {
			onSubmit: diagnosticResultFormSchema,
		},
		onSubmitInvalid: () => {
			focusFirstInvalidFormControl();
		},
		onSubmit: async ({ value }) => {
			if (!resultTargetOrder || !canEditOrder || mutation.isPending) return;
			const shouldFinalizeReview = reviewIntentRef.current && canFinalizeReview;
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
					diagnosticOrderId: resultTargetOrder.diagnosticOrderId,
					results: value.results.map((row) => {
						const trimmed = row.resultValue.trim();
						const parsedNum = Number(trimmed);
						const numericValue =
							trimmed.length > 0 && Number.isFinite(parsedNum)
								? parsedNum
								: null;
						return {
							parameterName: row.parameterName.trim(),
							resultValue: trimmed,
							numericValue,
							unit: row.unit.trim() || null,
							referenceRange: row.referenceRange.trim() || null,
							abnormalFlag: row.abnormalFlag,
							interpretationNotes: row.interpretationNotes.trim() || null,
							isCustomParameter: row.isCustomParameter,
						};
					}),
					attachments: value.attachments.map((att) => ({
						attachmentId: att.attachmentId,
						fileName: att.fileName,
						mimeType: att.mimeType,
						fileSizeBytes: att.fileSizeBytes,
						fileUrl: att.fileUrl,
					})),
					summaryNotes: value.summaryNotes.trim() || null,
					finalizeReview: shouldFinalizeReview,
				});
				closeResultSheet();
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถบันทึกผลตรวจและไฟล์แนบได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!resultTargetOrder) return;
		setSubmitError(null);
		setAttachmentError(null);
		reviewIntentRef.current = false;
		const allocKey = () => {
			const seq = seqRef.current;
			seqRef.current += 1;
			return `diag-draft-${seq}`;
		};
		form.reset({
			results: buildInitialDiagnosticResultRows({
				order: resultTargetOrder,
				nextLocalKey: allocKey,
			}),
			attachments: buildInitialDiagnosticAttachmentDrafts({
				attachments: resultTargetOrder.attachments,
				nextLocalKey: allocKey,
			}),
			summaryNotes: resultTargetOrder.summaryNotes ?? "",
		});
	}, [form, resultTargetOrder]);

	const isDirty = useStore(form.store, (state) => state.isDirty);
	const resultRows = useStore(form.store, (state) => state.values.results);
	const attachments = useStore(form.store, (state) => state.values.attachments);

	const {
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		handleSheetOpenChange,
		requestClose,
		confirmDiscardAndClose,
	} = useEncounterSheetDiscardGuard({
		isDirty,
		isSubmitting: mutation.isPending,
		onClose: closeResultSheet,
	});

	const addCustomParameterRow = () => {
		if (mutation.isPending) return;
		setSubmitError(null);
		const currentRows = form.getFieldValue("results");
		form.setFieldValue("results", [
			...currentRows,
			createEmptyCustomDiagnosticResultRow(nextLocalKey()),
		]);
	};

	const removeResultRow = (localKey: string) => {
		if (mutation.isPending) return;
		setSubmitError(null);
		const currentRows = form.getFieldValue("results");
		form.setFieldValue(
			"results",
			currentRows.filter((row) => row.localKey !== localKey),
		);
	};

	const triggerLocalFilePicker = () => {
		fileInputRef.current?.click();
	};

	const handleLocalFilesSelected = async (files: FileList | null) => {
		if (!files || files.length === 0 || mutation.isPending) return;
		setAttachmentError(null);
		setSubmitError(null);
		setIsReadingFiles(true);

		try {
			const currentAttachments = form.getFieldValue("attachments");
			const added: DiagnosticAttachmentDraftValues[] = [];
			for (const file of Array.from(files)) {
				const draft = await readLocalDiagnosticAttachmentFile({
					file,
					localKey: nextLocalKey(),
				});
				added.push(draft);
			}
			form.setFieldValue("attachments", [...currentAttachments, ...added]);
		} catch (error) {
			setAttachmentError(
				error instanceof Error
					? error.message
					: "ไม่สามารถอ่านไฟล์ที่เลือกได้ กรุณาลองใหม่อีกครั้ง",
			);
		} finally {
			setIsReadingFiles(false);
			if (fileInputRef.current) {
				fileInputRef.current.value = "";
			}
		}
	};

	const removeAttachment = (localKey: string) => {
		if (mutation.isPending) return;
		const currentAttachments = form.getFieldValue("attachments");
		form.setFieldValue(
			"attachments",
			currentAttachments.filter((item) => item.localKey !== localKey),
		);
	};

	const previewAttachmentDraft = (draft: DiagnosticAttachmentDraftValues) => {
		openPreviewAttachment({
			fileName: draft.fileName,
			mimeType: draft.mimeType,
			fileSizeBytes: draft.fileSizeBytes,
			fileUrl: draft.fileUrl,
			uploadedByName: currentStaff?.fullName ?? null,
			uploadedAt: null,
		});
	};

	const submitAsResultReady = () => {
		reviewIntentRef.current = false;
		void form.handleSubmit();
	};

	const submitAndReviewNow = () => {
		reviewIntentRef.current = true;
		void form.handleSubmit();
	};

	return {
		formId: "diagnostic-result-form",
		form,
		open: resultTargetOrder !== null,
		onOpenChange: handleSheetOpenChange,
		requestClose,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
		order: resultTargetOrder,
		petName: encounter.petName,
		petCode: encounter.petCode,
		isClosedEncounter: capabilities.isClosed,
		isVetAssistantMode: capabilities.isVetAssistantMode,
		canEditOrder,
		canFinalizeReview,
		isImagingOrder: resultTargetOrder
			? isImagingDiagnosticType(resultTargetOrder.diagnosticType)
			: false,
		typeLabel: resultTargetOrder
			? DIAGNOSTIC_TYPE_LABELS[resultTargetOrder.diagnosticType]
			: "",
		executionModeLabel: resultTargetOrder
			? DIAGNOSTIC_EXECUTION_MODE_META[resultTargetOrder.executionMode].label
			: "",
		resultRows,
		attachments: attachments.map((att) => ({
			...att,
			fileSizeLabel: formatAttachmentFileSizeLabel(att.fileSizeBytes),
			isImage: att.mimeType !== "application/pdf",
		})),
		abnormalFlagOptions: ABNORMAL_FLAG_OPTIONS,
		fileInputRef,
		isReadingFiles,
		attachmentError,
		addCustomParameterRow,
		removeResultRow,
		triggerLocalFilePicker,
		handleLocalFilesSelected,
		removeAttachment,
		previewAttachmentDraft,
		submitAsResultReady,
		submitAndReviewNow,
		isSubmitting: mutation.isPending,
		submitError,
		clearSubmitError: () => setSubmitError(null),
	};
}
