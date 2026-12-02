import { useCallback, useMemo } from "react";
import { useQueueBoardContext } from "#/client/features/queue/contexts/queue-board.context";
import { useTodayAppointmentRowContext } from "#/client/features/queue/contexts/today-appointment-row.context";
import {
	formatThaiTimeRange,
	getAppointmentTypeLabel,
	getBookingChannelLabel,
	getBookingStatusLabel,
	getConfirmationStatusLabel,
} from "#/client/features/queue/models/queue.helpers";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";

export function useTodayAppointmentCard() {
	const appointment = useTodayAppointmentRowContext();
	const {
		queueEntries,
		checkInAppointment,
		requestMarkNoShow,
		getVetDisplayName,
		setIsAppointmentsSheetOpen,
		openDetailSheet,
	} = useQueueBoardContext();

	const canCheckIn =
		appointment.bookingStatus === "PENDING_CONFIRMATION" ||
		appointment.bookingStatus === "CONFIRMED";

	const linkedQueueEntry = useMemo(
		() =>
			appointment.linkedQueueEntryId === null
				? null
				: (queueEntries.find(
						(item) => item.queueEntryId === appointment.linkedQueueEntryId,
					) ?? null),
		[appointment.linkedQueueEntryId, queueEntries],
	);

	const handleCheckIn = useCallback(() => {
		checkInAppointment(appointment.appointmentId);
	}, [appointment.appointmentId, checkInAppointment]);

	const handleMarkNoShow = useCallback(() => {
		requestMarkNoShow(appointment.appointmentId);
	}, [appointment.appointmentId, requestMarkNoShow]);

	const handleInspectLinkedQueue = useCallback(() => {
		if (!linkedQueueEntry) return;
		setIsAppointmentsSheetOpen(false);
		openDetailSheet(linkedQueueEntry.queueEntryId);
	}, [linkedQueueEntry, openDetailSheet, setIsAppointmentsSheetOpen]);

	return {
		appointmentId: appointment.appointmentId,
		appointmentNumber: appointment.appointmentNumber,
		timeRangeLabel: formatThaiTimeRange(
			appointment.scheduledStartAt,
			appointment.scheduledEndAt,
		),
		petId: appointment.petId,
		petName: appointment.petName,
		speciesName: appointment.speciesName,
		speciesGroup: appointment.speciesGroup,
		breedName: appointment.breedName,
		ownerName: appointment.ownerName,
		formattedPhone: formatPhoneNumber(appointment.ownerContact),
		appointmentTypeLabel: getAppointmentTypeLabel(appointment.appointmentType),
		bookingChannelLabel: getBookingChannelLabel(appointment.bookingChannel),
		bookingStatus: appointment.bookingStatus,
		bookingStatusLabel: getBookingStatusLabel(appointment.bookingStatus),
		confirmationStatus: appointment.confirmationStatus,
		confirmationStatusLabel: getConfirmationStatusLabel(
			appointment.confirmationStatus,
		),
		vetDisplayName: getVetDisplayName(appointment.veterinarianId),
		appointmentReason: appointment.appointmentReason,
		internalNotes: appointment.internalNotes,
		noShowNotes: appointment.noShowNotes,
		canCheckIn,
		linkedQueueNumber: linkedQueueEntry?.queueNumber ?? null,
		handleCheckIn,
		handleMarkNoShow,
		handleInspectLinkedQueue,
	};
}
