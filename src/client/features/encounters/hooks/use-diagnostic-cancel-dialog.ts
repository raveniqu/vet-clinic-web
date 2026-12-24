import { useStore } from "@tanstack/react-form";
import { useEffect, useState } from "react";
import { useCancelDiagnosticOrderMutation } from "#/client/caches/encounters/mutates/cancel-diagnostic-order.mutate";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabDiagnosticsContext } from "#/client/features/encounters/contexts/encounter-tab-diagnostics.context";
import { resolveEncounterSafetyActor } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import {
	DIAGNOSTIC_CANCEL_REASON_PRESETS,
	diagnosticCancelFormSchema,
} from "#/client/features/encounters/models/encounters-diagnostics-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";

export function useDiagnosticCancelDialog() {
	const { merged, permissions, currentStaff } = useEncounterDetailContext();
	const { capabilities, cancelTargetOrder, closeCancelDialog } =
		useEncounterTabDiagnosticsContext();
	const mutation = useCancelDiagnosticOrderMutation();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { encounter } = merged.detail;

	const form = useAppForm({
		defaultValues: {
			cancellationReason: "",
		},
		validators: {
			onSubmit: diagnosticCancelFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (
				!cancelTargetOrder ||
				!capabilities.canCancelOrders ||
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
					diagnosticOrderId: cancelTargetOrder.diagnosticOrderId,
					cancellationReason: value.cancellationReason.trim(),
				});
				closeCancelDialog();
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถยกเลิกคำสั่งตรวจได้ กรุณาลองใหม่อีกครั้ง",
				);
			}
		},
	});

	useEffect(() => {
		if (!cancelTargetOrder) return;
		setSubmitError(null);
		form.reset({
			cancellationReason: "",
		});
	}, [cancelTargetOrder, form]);

	const cancellationReasonValue = useStore(
		form.store,
		(state) => state.values.cancellationReason,
	);

	const handleOpenChange = (nextOpen: boolean) => {
		if (!nextOpen && !mutation.isPending) {
			closeCancelDialog();
		}
	};

	const applyPresetReason = (reason: string) => {
		setSubmitError(null);
		form.setFieldValue("cancellationReason", reason);
	};

	return {
		open: cancelTargetOrder !== null,
		order: cancelTargetOrder,
		form,
		presets: DIAGNOSTIC_CANCEL_REASON_PRESETS,
		cancellationReasonValue,
		isPending: mutation.isPending,
		submitError,
		applyPresetReason,
		onOpenChange: handleOpenChange,
		closeDialog: () => {
			if (!mutation.isPending) closeCancelDialog();
		},
	};
}
