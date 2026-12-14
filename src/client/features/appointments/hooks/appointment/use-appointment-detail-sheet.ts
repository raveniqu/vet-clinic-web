import { useCallback, useMemo } from "react";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import { formatThaiTimeRangeFromIsos } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import {
	BOOKING_STATUS_META_MAP,
	getAppointmentTypeVisualMeta,
} from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";

export function useAppointmentDetailSheet() {
	const { selectedAppointmentId, closeAppointmentDetail } =
		useAppointmentOverlayContext();
	const { appointments, getVetShortName } = useAppointmentsBoardData();

	const appointment = useMemo(
		() =>
			selectedAppointmentId !== null
				? (appointments.find(
						(item) => item.appointmentId === selectedAppointmentId,
					) ?? null)
				: null,
		[appointments, selectedAppointmentId],
	);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen) {
				closeAppointmentDetail();
			}
		},
		[closeAppointmentDetail],
	);

	const typeMeta = appointment
		? getAppointmentTypeVisualMeta(appointment.appointmentType)
		: null;
	const bookingMeta = appointment
		? BOOKING_STATUS_META_MAP[appointment.bookingStatus]
		: null;
	const dateLabel = appointment
		? formatThaiShortDate(appointment.appointmentDate)
		: "";
	const timeRangeLabel = appointment
		? formatThaiTimeRangeFromIsos(
				appointment.scheduledStartAt,
				appointment.scheduledEndAt,
			)
		: "";
	const vetShortName = appointment
		? getVetShortName(appointment.veterinarianId)
		: "";

	return {
		isOpen: selectedAppointmentId !== null && appointment !== null,
		appointment,
		typeMeta,
		bookingMeta,
		dateLabel,
		timeRangeLabel,
		vetShortName,
		handleOpenChange,
		handleClose: closeAppointmentDetail,
	};
}
