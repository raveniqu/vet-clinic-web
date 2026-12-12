import { useCallback, useEffect, useMemo } from "react";
import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import {
	NO_SHOW_REASON_PRESETS,
	reasonConfirmFormSchema,
} from "#/client/features/appointments/models/queue/queue-forms.model";
import { useAppForm } from "#/client/shared/components/app-form";
import { useQueueActions, useQueueBoardData } from "./use-queues";

export function useNoShowDialog() {
	const { noShowTargetAppointmentId, closeNoShowDialog } =
		useQueueOverlayContext();
	const { todayAppointments } = useQueueBoardData();
	const { markAppointmentNoShow, isMarkingNoShow } = useQueueActions();

	const targetAppointment = useMemo(
		() =>
			noShowTargetAppointmentId !== null
				? (todayAppointments.find(
						(apt) => apt.appointmentId === noShowTargetAppointmentId,
					) ?? null)
				: null,
		[noShowTargetAppointmentId, todayAppointments],
	);

	const form = useAppForm({
		defaultValues: { reason: NO_SHOW_REASON_PRESETS[0] ?? "" },
		validators: {
			onSubmit: reasonConfirmFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (!targetAppointment) return;
			await markAppointmentNoShow({
				appointmentId: targetAppointment.appointmentId,
				noShowNotes: value.reason.trim(),
			});
			closeNoShowDialog();
		},
	});

	const open = noShowTargetAppointmentId !== null && targetAppointment !== null;

	useEffect(() => {
		if (!open) {
			form.reset({ reason: NO_SHOW_REASON_PRESETS[0] ?? "" });
		}
	}, [form, open]);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (isMarkingNoShow && !nextOpen) return;
			if (!nextOpen) {
				closeNoShowDialog();
			}
		},
		[closeNoShowDialog, isMarkingNoShow],
	);

	const applyPresetReason = useCallback(
		(preset: string) => {
			form.setFieldValue("reason", preset);
		},
		[form],
	);

	return {
		open,
		targetAppointment,
		form,
		presets: NO_SHOW_REASON_PRESETS,
		isPending: isMarkingNoShow,
		handleOpenChange,
		closeNoShowDialog,
		applyPresetReason,
	};
}
