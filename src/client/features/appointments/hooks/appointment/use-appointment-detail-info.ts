import { useMemo } from "react";
import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import {
	BOOKING_CHANNEL_LABEL_MAP,
	getAppointmentTypeVisualMeta,
} from "#/client/features/appointments/helpers/appointment/appointment-display.helper";

export function useAppointmentDetailInfo() {
	const { appointment } = useAppointmentDetailContext();

	const infoView = useMemo(() => {
		if (!appointment) return null;

		const totalServiceDuration = appointment.services.reduce(
			(sum, item) => sum + item.durationMinutes,
			0,
		);

		return {
			isWalkIn: appointment.source === "WALK_IN",
			typeMeta: getAppointmentTypeVisualMeta(appointment.appointmentType),
			bookingChannelLabel:
				BOOKING_CHANNEL_LABEL_MAP[appointment.bookingChannel],
			appointmentReason: appointment.appointmentReason,
			internalNotes: appointment.internalNotes,
			services: appointment.services,
			totalServiceDuration,
		};
	}, [appointment]);

	return {
		hasAppointment: infoView !== null,
		infoView,
	};
}
