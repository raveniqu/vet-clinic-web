import { useMemo } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import {
	getAllowedAppointmentActions,
	getBookingChannelLabel,
	getBookingStatusMeta,
} from "#/client/features/appointments-old/models/appointment-transitions.helpers";
import {
	formatThaiLongDateHeading,
	formatThaiTimeRangeFromIsos,
} from "#/client/features/appointments-old/models/appointments-calendar.helpers";

export function useAppointmentDetailSheet() {
	const { appointments } = useAppointmentsWorkspaceContext();
	const {
		activeOverlay,
		closeActiveOverlay,
		openEditBooking,
		openNoShowDialog,
		openCancelDialog,
	} = useAppointmentsOverlaysContext();

	const isOpen = activeOverlay?.kind === "DETAIL";
	const appointment = useMemo(() => {
		if (activeOverlay?.kind !== "DETAIL") return null;
		return (
			appointments.find(
				(item) => item.appointmentId === activeOverlay.appointmentId,
			) ?? null
		);
	}, [activeOverlay, appointments]);

	const permissions = useMemo(
		() => (appointment ? getAllowedAppointmentActions(appointment) : null),
		[appointment],
	);

	return {
		isOpen,
		closeSheet: closeActiveOverlay,
		appointment,
		permissions,
		bookingMeta: appointment
			? getBookingStatusMeta(appointment.bookingStatus)
			: null,
		bookingChannelLabel: appointment
			? getBookingChannelLabel(appointment.bookingChannel)
			: "",
		dateHeading: appointment
			? formatThaiLongDateHeading(appointment.appointmentDate)
			: "",
		timeRangeLabel: appointment
			? formatThaiTimeRangeFromIsos(
					appointment.scheduledStartAt,
					appointment.scheduledEndAt,
				)
			: "",
		handleEditBooking: () => {
			if (appointment) openEditBooking(appointment.appointmentId);
		},
		handleMarkNoShow: () => {
			if (appointment) openNoShowDialog(appointment.appointmentId);
		},
		handleCancelBooking: () => {
			if (appointment) openCancelDialog(appointment.appointmentId);
		},
	};
}
