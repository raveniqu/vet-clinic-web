import { useCallback, useEffect } from "react";
import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import {
	CANCEL_REASON_PRESETS,
	reasonConfirmFormSchema,
} from "#/client/features/appointments/models/queue/queue-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";
import { useQueueActions, useQueueBoardData } from "./use-queues";

export function useCancelQueueDialog() {
	const { cancelTargetQueueId, closeCancelQueueDialog } =
		useQueueOverlayContext();
	const { queueEntriesById } = useQueueBoardData();
	const { transitionQueueStatus, isTransitioningStatus } = useQueueActions();

	const targetEntry =
		cancelTargetQueueId !== null
			? (queueEntriesById.get(cancelTargetQueueId) ?? null)
			: null;

	const form = useAppForm({
		defaultValues: { reason: "" },
		validators: {
			onSubmit: reasonConfirmFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (!targetEntry) return;
			await transitionQueueStatus({
				queueEntryId: targetEntry.queueEntryId,
				targetStatus: "CANCELLED",
				cancellationReason: value.reason.trim(),
			});
			closeCancelQueueDialog();
		},
	});

	const open = cancelTargetQueueId !== null && targetEntry !== null;

	useEffect(() => {
		if (!open) {
			form.reset({ reason: "" });
		}
	}, [form, open]);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (isTransitioningStatus && !nextOpen) return;
			if (!nextOpen) {
				closeCancelQueueDialog();
			}
		},
		[closeCancelQueueDialog, isTransitioningStatus],
	);

	const applyPresetReason = useCallback(
		(preset: string) => {
			form.setFieldValue("reason", preset);
		},
		[form],
	);

	return {
		open,
		targetEntry,
		form,
		presets: CANCEL_REASON_PRESETS,
		isPending: isTransitioningStatus,
		handleOpenChange,
		closeCancelQueueDialog,
		applyPresetReason,
	};
}
