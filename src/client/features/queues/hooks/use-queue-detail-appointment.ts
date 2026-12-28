import { useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import { useQueueDetailContext } from "#/client/features/queues/contexts/queue-detail.context";
import { useQueueOverlayContext } from "#/client/features/queues/contexts/queue-overlay.context";
import { getAppointmentServicesTotalMinutes } from "#/client/features/queues/helpers/queue-status.helper";
import { getArrivalVarianceMeta } from "#/client/features/queues/helpers/queue-time.helper";
import {
	formatDateToIsoDate,
	formatThaiTimeRange,
} from "#/client/shared/helpers/bangkok-time.helper";
import {
	getAppointmentTypeLabel,
	getBookingChannelLabel,
} from "#/client/shared/helpers/reception-display.helper";

export function useQueueDetailAppointment() {
	const navigate = useNavigate();
	const { selectedEntry } = useQueueDetailContext();
	const { closeQueueDetail } = useQueueOverlayContext();

	const appointment = selectedEntry?.appointmentSummary ?? null;

	const handleOpenAppointmentSchedule = useCallback(() => {
		if (!selectedEntry || !appointment) return;
		const parsedScheduledAt = new Date(appointment.scheduledStartAt);
		const targetDate = Number.isNaN(parsedScheduledAt.getTime())
			? selectedEntry.queueDate
			: formatDateToIsoDate(parsedScheduledAt);
		closeQueueDetail();
		void navigate({
			to: "/appointments",
			search: {
				date: targetDate,
				range: "day",
				appointmentId: appointment.appointmentId,
			},
		});
	}, [appointment, closeQueueDetail, navigate, selectedEntry]);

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
