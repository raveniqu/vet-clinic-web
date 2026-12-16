import { useCallback, useMemo } from "react";
import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import {
	CONFIRMATION_STATUS_META_MAP,
	REMINDER_CHANNEL_LABEL_MAP,
	REMINDER_DELIVERY_META_MAP,
	REMINDER_TYPE_LABEL_MAP,
} from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { formatThaiDateTimeLabel } from "#/client/features/appointments/helpers/queue/queue-time.helper";
import type { AppointmentConfirmationStatusDto } from "#/shared/schemas/appointments/appointment-enums.schema";

const CONFIRMATION_ORDER: readonly AppointmentConfirmationStatusDto[] = [
	"PENDING",
	"CONFIRMED",
	"NO_RESPONSE",
	"DECLINED",
];

export function useAppointmentDetailPdpa() {
	const {
		appointment,
		appointmentReminders,
		allowedActions,
		isUpdatingConfirmation,
		handleUpdateConfirmationStatus,
		openDialog,
	} = useAppointmentDetailContext();

	const confirmationOptions = useMemo(
		() =>
			CONFIRMATION_ORDER.map((status) => ({
				value: status,
				...CONFIRMATION_STATUS_META_MAP[status],
			})),
		[],
	);

	const reminderHistory = useMemo(
		() =>
			appointmentReminders.map((item) => {
				const scheduledLabel = formatThaiDateTimeLabel(item.scheduledAt);
				let timestampLabel = `กำหนดส่ง ${scheduledLabel}`;

				if (item.sentAt) {
					const sentLabel = formatThaiDateTimeLabel(item.sentAt);
					const scheduledMs = Date.parse(item.scheduledAt);
					const sentMs = Date.parse(item.sentAt);
					const hasScheduledGap =
						!Number.isNaN(scheduledMs) &&
						!Number.isNaN(sentMs) &&
						Math.abs(sentMs - scheduledMs) >= 60_000 &&
						sentLabel !== scheduledLabel;

					timestampLabel = hasScheduledGap
						? `ส่งเมื่อ ${sentLabel} (กำหนด ${scheduledLabel})`
						: `ส่งเมื่อ ${sentLabel}`;
				}

				return {
					reminderId: item.reminderId,
					reminderTypeLabel: REMINDER_TYPE_LABEL_MAP[item.reminderType],
					channel: item.channel,
					channelLabel: REMINDER_CHANNEL_LABEL_MAP[item.channel],
					deliveryMeta: REMINDER_DELIVERY_META_MAP[item.deliveryStatus],
					timestampLabel,
					recipient: item.recipient,
					messageContent: item.messageContent,
					sentByName: item.sentByName,
					lastError: item.lastError,
				};
			}),
		[appointmentReminders],
	);

	const handleConfirmationToggle = useCallback(
		(nextValues: readonly unknown[]) => {
			const nextStatus = nextValues[0];
			if (
				typeof nextStatus !== "string" ||
				!(nextStatus in CONFIRMATION_STATUS_META_MAP) ||
				!appointment ||
				nextStatus === appointment.confirmationStatus
			) {
				return;
			}
			void handleUpdateConfirmationStatus(
				nextStatus as AppointmentConfirmationStatusDto,
			);
		},
		[appointment, handleUpdateConfirmationStatus],
	);

	const handleOpenReminderDialog = useCallback(() => {
		openDialog("reminder");
	}, [openDialog]);

	if (!appointment) {
		return {
			hasAppointment: false as const,
			ownerAppointmentConsent: true,
			confirmationStatus: "PENDING" as const,
			confirmationLabel: "",
			confirmedAtLabel: null as string | null,
			canUpdateConfirmation: false,
			canSendReminder: false,
			isUpdatingConfirmation: false,
			confirmationOptions,
			reminderHistory,
			handleConfirmationToggle,
			handleOpenReminderDialog,
		};
	}

	return {
		hasAppointment: true as const,
		ownerAppointmentConsent: appointment.ownerAppointmentConsent,
		confirmationStatus: appointment.confirmationStatus,
		confirmationLabel:
			CONFIRMATION_STATUS_META_MAP[appointment.confirmationStatus].label,
		confirmedAtLabel: appointment.confirmedAt
			? formatThaiDateTimeLabel(appointment.confirmedAt)
			: null,
		canUpdateConfirmation: allowedActions.canUpdateConfirmation,
		canSendReminder: allowedActions.canSendReminder,
		isUpdatingConfirmation,
		confirmationOptions,
		reminderHistory,
		handleConfirmationToggle,
		handleOpenReminderDialog,
	};
}
