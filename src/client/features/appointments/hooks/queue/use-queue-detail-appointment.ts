import { useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import { useQueueDetailContext } from "#/client/features/appointments/contexts/queue/queue-detail.context";
import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import {
	getAppointmentServicesTotalMinutes,
	getAppointmentTypeLabel,
	getBookingChannelLabel,
} from "#/client/features/appointments/helpers/queue/queue-status.helper";
import {
	formatThaiTimeRange,
	getArrivalVarianceMeta,
} from "#/client/features/appointments/helpers/queue/queue-time.helper";

export function useQueueDetailAppointment() {
	const navigate = useNavigate();
	const { selectedEntry } = useQueueDetailContext();
	const { closeQueueDetail } = useQueueOverlayContext();

	const appointment = selectedEntry?.appointmentSummary ?? null;

	const handleOpenAppointmentSchedule = useCallback(() => {
		closeQueueDetail();
		void navigate({
			to: "/appointments",
			search: (prev) => ({
				...prev,
				mode: "appointment",
				range: "day",
			}),
		});
	}, [closeQueueDetail, navigate]);

	if (!selectedEntry || !appointment) {
		return {
			hasAppointment: false as const,
			appointment: null,
			appointmentTypeLabel: "",
			bookingChannelLabel: "",
			timeRangeLabel: "",
			totalMinutes: 0,
			arrivalVariance: null,
			handleOpenAppointmentSchedule,
		};
	}

	return {
		hasAppointment: true as const,
		appointment,
		appointmentTypeLabel: getAppointmentTypeLabel(appointment.appointmentType),
		bookingChannelLabel: getBookingChannelLabel(appointment.bookingChannel),
		timeRangeLabel: formatThaiTimeRange(
			appointment.scheduledStartAt,
			appointment.scheduledEndAt,
		),
		totalMinutes: getAppointmentServicesTotalMinutes(appointment.services),
		arrivalVariance: getArrivalVarianceMeta(
			appointment.scheduledStartAt,
			selectedEntry.arrivedAt,
		),
		handleOpenAppointmentSchedule,
	};
}
