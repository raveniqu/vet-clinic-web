import { useCallback, useEffect, useState } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import {
	getReminderChannelLabel,
	isDigitalReminderChannel,
} from "#/client/features/appointments-old/models/appointment-transitions.helpers";
import { formatThaiTimeRangeFromIsos } from "#/client/features/appointments-old/models/appointments-calendar.helpers";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import type { ReminderChannelDto } from "#/shared/schemas/appointments-old.schema";

const REMINDER_CHANNELS: readonly ReminderChannelDto[] = [
	"PHONE",
	"LINE_OA",
	"SMS",
	"EMAIL",
];

export function useRescheduleConfirmDialog() {
	const { rescheduleAppointment, getVetDisplayName } =
		useAppointmentsWorkspaceContext();
	const { pendingReschedule, closeRescheduleConfirm } =
		useAppointmentsOverlaysContext();

	const [rescheduleNotes, setRescheduleNotes] = useState("");
	const [resetConfirmationToPending, setResetConfirmationToPending] =
		useState(true);
	const [sendReminderUpdate, setSendReminderUpdate] = useState(false);
	const [reminderChannel, setReminderChannel] =
		useState<ReminderChannelDto>("PHONE");

	useEffect(() => {
		if (!pendingReschedule) return;
		const consent = pendingReschedule.appointment.ownerAppointmentConsent;
		setRescheduleNotes("");
		setResetConfirmationToPending(true);
		setSendReminderUpdate(consent);
		setReminderChannel(
			consent && pendingReschedule.appointment.ownerLineId
				? "LINE_OA"
				: "PHONE",
		);
	}, [pendingReschedule]);

	const isOpen = pendingReschedule !== null;
	const hasPdpaConsent =
		pendingReschedule?.appointment.ownerAppointmentConsent ?? false;

	const handleConfirm = useCallback(() => {
		if (!pendingReschedule) return;
		const safeChannel =
			!hasPdpaConsent && isDigitalReminderChannel(reminderChannel)
				? "PHONE"
				: reminderChannel;

		rescheduleAppointment({
			appointmentId: pendingReschedule.appointment.appointmentId,
			newAppointmentDate: pendingReschedule.targetDate,
			newScheduledStartAt: pendingReschedule.targetStartAt,
			newScheduledEndAt: pendingReschedule.targetEndAt,
			newVeterinarianId: pendingReschedule.targetVeterinarianId,
			rescheduleNotes: rescheduleNotes.trim() || null,
			resetConfirmationToPending,
			sendReminderUpdate,
			reminderChannel: safeChannel,
		});
		closeRescheduleConfirm();
	}, [
		closeRescheduleConfirm,
		hasPdpaConsent,
		pendingReschedule,
		reminderChannel,
		rescheduleAppointment,
		rescheduleNotes,
		resetConfirmationToPending,
		sendReminderUpdate,
	]);

	const channelOptions = REMINDER_CHANNELS.map((ch) => ({
		value: ch,
		label:
			!hasPdpaConsent && isDigitalReminderChannel(ch)
				? `${getReminderChannelLabel(ch)} (ไม่รับแจ้งเตือนอัตโนมัติ)`
				: getReminderChannelLabel(ch),
		disabled: !hasPdpaConsent && isDigitalReminderChannel(ch),
	}));

	return {
		isOpen,
		pendingReschedule,
		closeDialog: closeRescheduleConfirm,
		hasPdpaConsent,
		oldScheduleLabel: pendingReschedule
			? `${formatThaiShortDate(pendingReschedule.appointment.appointmentDate)} · ${formatThaiTimeRangeFromIsos(pendingReschedule.appointment.scheduledStartAt, pendingReschedule.appointment.scheduledEndAt)}`
			: "",
		newScheduleLabel: pendingReschedule
			? `${formatThaiShortDate(pendingReschedule.targetDate)} · ${formatThaiTimeRangeFromIsos(pendingReschedule.targetStartAt, pendingReschedule.targetEndAt)}`
			: "",
		oldVetName: pendingReschedule
			? getVetDisplayName(pendingReschedule.appointment.veterinarianId)
			: "",
		newVetName: pendingReschedule
			? getVetDisplayName(pendingReschedule.targetVeterinarianId)
			: "",
		rescheduleNotes,
		setRescheduleNotes,
		resetConfirmationToPending,
		setResetConfirmationToPending,
		sendReminderUpdate,
		setSendReminderUpdate,
		reminderChannel,
		setReminderChannel,
		channelOptions,
		handleConfirm,
	};
}
