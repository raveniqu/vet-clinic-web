import { useEffect, useState } from "react";
import { useReviewDiagnosticOrderMutation } from "#/client/caches/encounters/mutates/review-diagnostic-order.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabDiagnosticsContext } from "#/client/features/encounters/contexts/encounter-tab-diagnostics.context";
import { DIAGNOSTIC_ABNORMAL_FLAG_META } from "#/client/features/encounters/helpers/encounter-tab-diagnostics.helper";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { diagnosticReviewFormSchema } from "#/client/features/encounters/models/encounters-diagnostics-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";

export function useDiagnosticReviewDialog() {
	const { merged, permissions, currentStaff, setActiveTab } =
		useEncounterDetailContext();
	const {
		capabilities,
		reviewTargetOrder,
		closeReviewDialog,
		openResultSheet,
	} = useEncounterTabDiagnosticsContext();
	const mutation = useReviewDiagnosticOrderMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter } = merged.detail;

	const form = useAppForm({
		defaultValues: {
			reviewSummaryNotes: reviewTargetOrder?.summaryNotes ?? "",
		},
		validators: {
			onSubmit: diagnosticReviewFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (
				!reviewTargetOrder ||
				!capabilities.canReviewResults ||
				mutation.isPending
			) {
				return;
			}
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
					diagnosticOrderId: reviewTargetOrder.diagnosticOrderId,
					reviewSummaryNotes: value.reviewSummaryNotes.trim() || null,
				});
				closeReviewDialog();
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถรับรองผลตรวจวินิจฉัยได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!reviewTargetOrder) return;
		setSubmitError(null);
		form.reset({
			reviewSummaryNotes: reviewTargetOrder.summaryNotes ?? "",
		});
	}, [form, reviewTargetOrder]);

	const handleOpenChange = (nextOpen: boolean) => {
		if (!nextOpen && !mutation.isPending) {
			closeReviewDialog();
		}
	};

	const openResultEditorInstead = () => {
		if (!reviewTargetOrder || mutation.isPending) return;
		openResultSheet(reviewTargetOrder);
	};

	const jumpToAmendmentsAfterClose = () => {
		closeReviewDialog();
		setActiveTab("documents-amendments", undefined, "documents");
	};

	const criticalParameters = (reviewTargetOrder?.results ?? [])
		.filter((item) => item.abnormalFlag === "CRITICAL")
		.map((item) => ({
			...item,
			flagLabel: DIAGNOSTIC_ABNORMAL_FLAG_META[item.abnormalFlag].label,
		}));

	return {
		open: reviewTargetOrder !== null,
		order: reviewTargetOrder,
		form,
		isClosedEncounter: capabilities.isClosed,
		criticalParameters,
		isPending: mutation.isPending,
		submitError,
		onOpenChange: handleOpenChange,
		closeDialog: () => {
			if (!mutation.isPending) closeReviewDialog();
		},
		openResultEditorInstead,
		jumpToAmendmentsAfterClose,
	};
}
