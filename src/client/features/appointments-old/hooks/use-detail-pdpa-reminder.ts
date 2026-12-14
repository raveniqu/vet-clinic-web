import { useCallback, useEffect, useMemo, useState } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import {
	getAllowedAppointmentActions,
	getConfirmationStatusMeta,
	getReminderChannelLabel,
	getReminderDeliveryStatusMeta,
	getReminderTypeLabel,
	isDigitalReminderChannel,
} from "#/client/features/appointments-old/models/appointment-transitions.helpers";
import { formatThaiTimeRangeFromIsos } from "#/client/features/appointments-old/models/appointments-calendar.helpers";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import type {
	ConfirmationStatusDto,
	ReminderChannelDto,
	ReminderTypeDto,
} from "#/shared/schemas/appointments-old.schema";

const REMINDER_CHANNELS: readonly ReminderChannelDto[] = [
	"PHONE",
	"LINE_OA",
	"SMS",
	"EMAIL",
];

const CONFIRMATION_OPTIONS: readonly ConfirmationStatusDto[] = [
	"PENDING",
	"CONFIRMED",
	"DECLINED",
	"NO_RESPONSE",
];

export function useDetailPdpaReminder() {
	const {
		appointments,
		getRemindersForAppointment,
		updateConfirmationStatus,
		createReminder,
	} = useAppointmentsWorkspaceContext();
	const { activeOverlay } = useAppointmentsOverlaysContext();

	const appointment = useMemo(() => {
		if (activeOverlay?.kind !== "DETAIL") return null;
		return (
			appointments.find(
				(item) => item.appointmentId === activeOverlay.appointmentId,
			) ?? null
		);
	}, [activeOverlay, appointments]);

	const [reminderType, setReminderType] = useState<ReminderTypeDto>(
		"CONFIRMATION_FOLLOW_UP",
	);
	const [reminderChannel, setReminderChannel] =
		useState<ReminderChannelDto>("PHONE");
	const [reminderMessage, setReminderMessage] = useState("");

	useEffect(() => {
		if (!appointment) return;
		const defaultChannel: ReminderChannelDto =
			appointment.ownerAppointmentConsent && appointment.ownerLineId
				? "LINE_OA"
				: "PHONE";
		setReminderChannel(defaultChannel);
		setReminderMessage(
			`แจ้งเตือนนัดหมาย ${appointment.petName} วันที่ ${formatThaiShortDate(appointment.appointmentDate)} เวลา ${formatThaiTimeRangeFromIsos(appointment.scheduledStartAt, appointment.scheduledEndAt)}`,
		);
	}, [appointment]);

	const permissions = useMemo(
		() => (appointment ? getAllowedAppointmentActions(appointment) : null),
		[appointment],
	);

	const reminders = useMemo(
		() =>
			appointment ? getRemindersForAppointment(appointment.appointmentId) : [],
		[appointment, getRemindersForAppointment],
	);

	const handleSendReminder = useCallback(() => {
		if (!appointment || reminderMessage.trim().length === 0) return;
		createReminder({
			appointmentId: appointment.appointmentId,
			reminderType,
			channel: reminderChannel,
			messageContent: reminderMessage.trim(),
		});
	}, [
		appointment,
		createReminder,
		reminderChannel,
		reminderMessage,
		reminderType,
	]);

	const reminderChannelOptions = useMemo(() => {
		const pdpaAllowed = appointment?.ownerAppointmentConsent ?? false;
		return REMINDER_CHANNELS.map((ch) => ({
			value: ch,
			label:
				isDigitalReminderChannel(ch) && !pdpaAllowed
					? `${getReminderChannelLabel(ch)} (ไม่รับแจ้งเตือนอัตโนมัติ)`
					: getReminderChannelLabel(ch),
			disabled: isDigitalReminderChannel(ch) && !pdpaAllowed,
		}));
	}, [appointment?.ownerAppointmentConsent]);

	const confirmationOptions = useMemo(
		() =>
			CONFIRMATION_OPTIONS.map((status) => ({
				value: status,
				label: getConfirmationStatusMeta(status).label,
			})),
		[],
	);

	return {
		appointment,
		permissions,
		confirmationOptions,
		reminders: reminders.map((rem) => ({
			...rem,
			typeLabel: getReminderTypeLabel(rem.reminderType),
			channelLabel: getReminderChannelLabel(rem.channel),
			deliveryMeta: getReminderDeliveryStatusMeta(rem.deliveryStatus),
		})),
		reminderType,
		setReminderType,
		reminderChannel,
		setReminderChannel,
		reminderChannelOptions,
		reminderMessage,
		setReminderMessage,
		handleSendReminder,
		handleConfirmationChange: (val: string | null) => {
			if (!appointment || !val) return;
			updateConfirmationStatus(
				appointment.appointmentId,
				val as ConfirmationStatusDto,
			);
		},
	};
}
