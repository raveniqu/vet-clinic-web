import { useCallback } from "react";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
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
import { formatDateToIsoDate } from "#/client/shared/helpers/bangkok-time.helper";

export function useQueueDetailAppointment() {
	const { openAppointmentDateView } = useAppointmentsHeaderContext();
	const { openAppointmentDetail } = useAppointmentOverlayContext();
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
		openAppointmentDateView(targetDate, "day");
		openAppointmentDetail(appointment.appointmentId);
	}, [
		appointment,
		closeQueueDetail,
		openAppointmentDateView,
		openAppointmentDetail,
		selectedEntry,
	]);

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
