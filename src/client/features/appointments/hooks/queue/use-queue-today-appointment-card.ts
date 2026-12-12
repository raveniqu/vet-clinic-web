import { useNavigate } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import { useTodayAppointmentRowContext } from "#/client/features/appointments/contexts/queue/today-appointment-row.context";
import {
	getAppointmentServicesTotalMinutes,
	getAppointmentTypeLabel,
	getBookingChannelLabel,
	getBookingStatusLabel,
	getConfirmationStatusLabel,
} from "#/client/features/appointments/helpers/queue/queue-status.helper";
import { formatThaiTimeRange } from "#/client/features/appointments/helpers/queue/queue-time.helper";
import { useClipboardCopy } from "#/client/shared/hooks/use-clipboard-copy";
import { useQueueActions, useQueueBoardData } from "./use-queues";

export function useQueueTodayAppointmentCard() {
	const navigate = useNavigate();
	const { appointment } = useTodayAppointmentRowContext();
	const { getVetDisplayName, simulatedNowIso } = useQueueBoardData();
	const { checkInAppointment, isCheckingIn } = useQueueActions();
	const { openNoShowDialog, openQueueDetail, closeTodaySheet } =
		useQueueOverlayContext();
	const { isCopied, copyValue } = useClipboardCopy<"phone">();

	const [isPendingThisCard, setIsPendingThisCard] = useState(false);

	const canCheckIn =
		appointment.bookingStatus === "PENDING_CONFIRMATION" ||
		appointment.bookingStatus === "CONFIRMED";

	const isCheckedIn =
		appointment.bookingStatus === "CHECKED_IN" ||
		appointment.bookingStatus === "IN_SERVICE";

	const isTerminal = !canCheckIn && !isCheckedIn;

	const isOverdue =
		canCheckIn &&
		new Date(simulatedNowIso).getTime() >
			new Date(appointment.scheduledStartAt).getTime();

	const vetName = getVetDisplayName(appointment.veterinarianId);
	const totalDurationMinutes = getAppointmentServicesTotalMinutes(
		appointment.services,
	);
	const timeRangeLabel = formatThaiTimeRange(
		appointment.scheduledStartAt,
		appointment.scheduledEndAt,
	);

	const bookingStatusTone:
		| "info"
		| "success"
		| "warning"
		| "negative"
		| "ghost" =
		appointment.bookingStatus === "CONFIRMED"
			? "info"
			: appointment.bookingStatus === "CHECKED_IN" ||
					appointment.bookingStatus === "COMPLETED"
				? "success"
				: appointment.bookingStatus === "PENDING_CONFIRMATION" ||
						appointment.bookingStatus === "IN_SERVICE"
					? "warning"
					: appointment.bookingStatus === "NO_SHOW" ||
							appointment.bookingStatus === "CANCELLED"
						? "negative"
						: "ghost";

	const handleOneClickCheckIn = useCallback(async () => {
		if (!canCheckIn || isCheckingIn) return;
		setIsPendingThisCard(true);
		try {
			await checkInAppointment({
				appointmentId: appointment.appointmentId,
				priorityLevel: "NORMAL",
				veterinarianId: appointment.veterinarianId,
				notes: null,
			});
		} finally {
			setIsPendingThisCard(false);
		}
	}, [
		appointment.appointmentId,
		appointment.veterinarianId,
		canCheckIn,
		checkInAppointment,
		isCheckingIn,
	]);

	const handleOpenNoShow = useCallback(() => {
		openNoShowDialog(appointment.appointmentId);
	}, [appointment.appointmentId, openNoShowDialog]);

	const handleViewLinkedQueue = useCallback(() => {
		if (appointment.linkedQueueEntryId === null) return;
		closeTodaySheet();
		openQueueDetail(appointment.linkedQueueEntryId);
	}, [appointment.linkedQueueEntryId, closeTodaySheet, openQueueDetail]);

	const handleSwitchToAppointmentMode = useCallback(() => {
		closeTodaySheet();
		void navigate({
			to: "/appointments",
			search: (prev) => ({
				...prev,
				mode: "appointment",
				range: "day",
			}),
		});
	}, [closeTodaySheet, navigate]);

	const handleCopyPhone = useCallback(() => {
		void copyValue("phone", appointment.ownerPhone);
	}, [appointment.ownerPhone, copyValue]);

	return {
		appointment,
		timeRangeLabel,
		vetName,
		appointmentTypeLabel: getAppointmentTypeLabel(appointment.appointmentType),
		bookingChannelLabel: getBookingChannelLabel(appointment.bookingChannel),
		bookingStatusLabel: getBookingStatusLabel(appointment.bookingStatus),
		bookingStatusTone,
		confirmationStatusLabel: getConfirmationStatusLabel(
			appointment.confirmationStatus,
		),
		totalDurationMinutes,
		canCheckIn,
		isCheckedIn,
		isTerminal,
		isOverdue,
		isBusy: isPendingThisCard || isCheckingIn,
		isPhoneCopied: isCopied("phone"),
		handleCopyPhone,
		handleOneClickCheckIn,
		handleOpenNoShow,
		handleViewLinkedQueue,
		handleSwitchToAppointmentMode,
	};
}
