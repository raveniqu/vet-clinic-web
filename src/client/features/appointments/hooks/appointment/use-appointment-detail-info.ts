import { useCallback, useMemo } from "react";
import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import { formatThaiTimeRangeFromIsos } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import {
	BOOKING_CHANNEL_LABEL_MAP,
	getAppointmentTypeVisualMeta,
} from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";

export function useAppointmentDetailInfo() {
	const {
		appointment,
		vets,
		vetsById,
		getVetShortName,
		allowedActions,
		enterEditMode,
		openDialog,
	} = useAppointmentDetailContext();

	const activeVetsCount = useMemo(
		() => vets.filter((vet) => vet.status === "ACTIVE").length,
		[vets],
	);
	const isReassignVetDisabled = Boolean(
		allowedActions.canReassignVet &&
			appointment &&
			appointment.veterinarianId !== null &&
			activeVetsCount <= 1,
	);

	const infoView = useMemo(() => {
		if (!appointment) return null;

		const assignedVet =
			appointment.veterinarianId !== null
				? (vetsById.get(appointment.veterinarianId) ?? null)
				: null;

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
			vetDisplayName:
				assignedVet?.fullName ?? getVetShortName(appointment.veterinarianId),
			vetLicenseNumber: assignedVet?.licenseNumber ?? null,
			isUnassignedVet: appointment.veterinarianId === null,
			typeMeta: getAppointmentTypeVisualMeta(appointment.appointmentType),
			bookingChannelLabel:
				BOOKING_CHANNEL_LABEL_MAP[appointment.bookingChannel],
			appointmentReason: appointment.appointmentReason,
			internalNotes: appointment.internalNotes,
			services: appointment.services,
			totalServiceDuration,
		};
	}, [appointment, getVetShortName, vetsById]);

	const handleEnterEdit = useCallback(() => {
		enterEditMode();
	}, [enterEditMode]);

	const handleOpenReschedule = useCallback(() => {
		openDialog("reschedule");
	}, [openDialog]);

	const handleOpenReassignVet = useCallback(() => {
		if (isReassignVetDisabled) return;
		openDialog("reassign-vet");
	}, [isReassignVetDisabled, openDialog]);

	return {
		hasAppointment: infoView !== null,
		infoView,
		canEditDetails: allowedActions.canEditDetails,
		canReschedule: allowedActions.canReschedule,
		canReassignVet: allowedActions.canReassignVet,
		isReassignVetDisabled,
		reassignVetDisabledTooltip: "ต้องมีสัตวแพทย์ที่ปฏิบัติงานมากกว่า 1 ท่านจึงจะโอนเคสได้",
		handleEnterEdit,
		handleOpenReschedule,
		handleOpenReassignVet,
	};
}
