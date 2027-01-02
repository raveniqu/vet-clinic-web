import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { getCurrentStaffQuery } from "#/client/caches/auth/queries/get-current-staff.query";
import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import { formatThaiTimeRangeFromIsos } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import {
	BOOKING_CHANNEL_LABEL_MAP,
	getAppointmentTypeVisualMeta,
} from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";

export function useAppointmentDetailInfo() {
	const { appointment, allowedActions, enterEditMode, openDialog } =
		useAppointmentDetailContext();
	const currentStaffQuery = useQuery(getCurrentStaffQuery());

	const infoView = useMemo(() => {
		if (!appointment) return null;

		const startMs = Date.parse(appointment.scheduledStartAt);
		const endMs = Date.parse(appointment.scheduledEndAt);
		const durationMinutes =
			!Number.isNaN(startMs) && !Number.isNaN(endMs)
				? Math.max(15, Math.round((endMs - startMs) / 60_000))
				: 30;

		const totalServiceDuration = appointment.services.reduce(
			(sum, item) => sum + item.durationMinutes,
			0,
		);

		return {
			dateLabel: formatThaiShortDate(appointment.appointmentDate),
			timeRangeLabel: formatThaiTimeRangeFromIsos(
				appointment.scheduledStartAt,
				appointment.scheduledEndAt,
			),
			durationMinutes,
			responsibleStaffName: currentStaffQuery.data?.fullName ?? "ผู้ดูแลคลินิก",
			typeMeta: getAppointmentTypeVisualMeta(appointment.appointmentType),
			bookingChannelLabel:
				BOOKING_CHANNEL_LABEL_MAP[appointment.bookingChannel],
			appointmentReason: appointment.appointmentReason,
			internalNotes: appointment.internalNotes,
			services: appointment.services,
			totalServiceDuration,
		};
	}, [appointment, currentStaffQuery.data?.fullName]);

	const handleEnterEdit = useCallback(() => {
		enterEditMode();
	}, [enterEditMode]);

	const handleOpenReschedule = useCallback(() => {
		openDialog("reschedule");
	}, [openDialog]);

	return {
		hasAppointment: infoView !== null,
		infoView,
		canEditDetails: allowedActions.canEditDetails,
		canReschedule: allowedActions.canReschedule,
		handleEnterEdit,
		handleOpenReschedule,
	};
}
