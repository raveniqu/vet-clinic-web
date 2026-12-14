import { useCallback, useEffect, useMemo, useState } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import {
	getCancellationTypeLabel,
	getReminderChannelLabel,
	isDigitalReminderChannel,
} from "#/client/features/appointments-old/models/appointment-transitions.helpers";
import type {
	CancellationTypeDto,
	ReminderChannelDto,
} from "#/shared/schemas/appointments-old.schema";

const CANCELLATION_TYPES: readonly CancellationTypeDto[] = [
	"OWNER_REQUEST",
	"VET_UNAVAILABLE",
	"CLINIC_CLOSURE",
	"OTHER",
];

const NOTICE_CHANNELS: readonly ReminderChannelDto[] = [
	"PHONE",
	"LINE_OA",
	"SMS",
	"EMAIL",
];

export function useCancelAppointmentDialog() {
	const { appointments, cancelAppointment } = useAppointmentsWorkspaceContext();
	const {
		activeOverlay,
		pendingCancelAppointmentId,
		pendingCancelDefaults,
		closeCancelDialog,
		closeActiveOverlay,
	} = useAppointmentsOverlaysContext();

	const appointment = useMemo(
		() =>
			pendingCancelAppointmentId !== null
				? (appointments.find(
						(item) => item.appointmentId === pendingCancelAppointmentId,
					) ?? null)
				: null,
		[appointments, pendingCancelAppointmentId],
	);

	const [cancellationType, setCancellationType] =
		useState<CancellationTypeDto>("OWNER_REQUEST");
	const [cancellationReason, setCancellationReason] = useState("");
	const [sendCancellationNotice, setSendCancellationNotice] = useState(false);
	const [noticeChannel, setNoticeChannel] =
		useState<ReminderChannelDto>("PHONE");
	const [reasonError, setReasonError] = useState<string | null>(null);

	useEffect(() => {
		if (!appointment) return;
		setCancellationType(
			pendingCancelDefaults?.cancellationType ?? "OWNER_REQUEST",
		);
		setCancellationReason(pendingCancelDefaults?.cancellationReason ?? "");
		setReasonError(null);
		setSendCancellationNotice(appointment.ownerAppointmentConsent);
		setNoticeChannel(
			appointment.ownerAppointmentConsent && appointment.ownerLineId
				? "LINE_OA"
				: "PHONE",
		);
	}, [appointment, pendingCancelDefaults]);

	const hasPdpaConsent = appointment?.ownerAppointmentConsent ?? false;

	const cancellationTypeOptions = useMemo(
		() =>
			CANCELLATION_TYPES.map((type) => ({
				value: type,
				label: getCancellationTypeLabel(type),
			})),
		[],
	);

	const noticeChannelOptions = useMemo(
		() =>
			NOTICE_CHANNELS.map((ch) => ({
				value: ch,
				label:
					!hasPdpaConsent && isDigitalReminderChannel(ch)
						? `${getReminderChannelLabel(ch)} (ไม่รับแจ้งเตือนอัตโนมัติ)`
						: getReminderChannelLabel(ch),
				disabled: !hasPdpaConsent && isDigitalReminderChannel(ch),
			})),
		[hasPdpaConsent],
	);

	const handleSubmit = useCallback(() => {
		if (!appointment) return;
		const trimmed = cancellationReason.trim();
		if (trimmed.length === 0) {
			setReasonError("กรุณาระบุเหตุผลในการยกเลิกนัดหมาย");
			return;
		}
		const safeChannel =
			!hasPdpaConsent && isDigitalReminderChannel(noticeChannel)
				? "PHONE"
				: noticeChannel;

		cancelAppointment({
			appointmentId: appointment.appointmentId,
			cancellationType,
			cancellationReason: trimmed,
			sendCancellationNotice,
			noticeChannel: safeChannel,
		});
		closeCancelDialog();
		if (activeOverlay?.kind === "DETAIL") {
			closeActiveOverlay();
		}
	}, [
		activeOverlay?.kind,
		appointment,
		cancelAppointment,
		cancellationReason,
		cancellationType,
		closeActiveOverlay,
		closeCancelDialog,
		hasPdpaConsent,
		noticeChannel,
		sendCancellationNotice,
	]);

	return {
		isOpen: appointment !== null,
		appointment,
		closeDialog: closeCancelDialog,
		hasPdpaConsent,
		cancellationType,
		setCancellationType: (val: string | null) => {
			if (val) setCancellationType(val as CancellationTypeDto);
		},
		cancellationTypeOptions,
		cancellationReason,
		setCancellationReason: (val: string) => {
			setReasonError(null);
			setCancellationReason(val);
		},
		reasonError,
		sendCancellationNotice,
		setSendCancellationNotice,
		noticeChannel,
		setNoticeChannel: (val: string | null) => {
			if (val) setNoticeChannel(val as ReminderChannelDto);
		},
		noticeChannelOptions,
		handleSubmit,
	};
}
