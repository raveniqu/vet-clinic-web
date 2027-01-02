import { useMemo } from "react";
import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import { formatThaiTimeRangeFromIsos } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import {
	BOOKING_STATUS_META_MAP,
	getPetStatusBookingMeta,
	PET_TEMPERAMENT_META_MAP,
} from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import {
	formatPhoneNumber,
	formatThaiShortDate,
} from "#/client/shared/helpers/formatters";
import { getPriorityLabel } from "#/client/shared/helpers/reception-display.helper";

export function useAppointmentDetailHeader() {
	const { appointment, isEditMode, isSameDayAsToday } =
		useAppointmentDetailContext();

	const viewModel = useMemo(() => {
		if (!appointment) return null;

		const bookingMeta = BOOKING_STATUS_META_MAP[appointment.bookingStatus];
		const temperamentMeta =
			PET_TEMPERAMENT_META_MAP[appointment.petTemperament];
		const petStatusMeta = getPetStatusBookingMeta(appointment.petStatus);
		const dateLabel = formatThaiShortDate(appointment.appointmentDate);
		const timeRangeLabel = formatThaiTimeRangeFromIsos(
			appointment.scheduledStartAt,
			appointment.scheduledEndAt,
		);
		const startMs = Date.parse(appointment.scheduledStartAt);
		const endMs = Date.parse(appointment.scheduledEndAt);
		const durationMinutes =
			!Number.isNaN(startMs) && !Number.isNaN(endMs)
				? Math.max(15, Math.round((endMs - startMs) / 60_000))
				: 30;

		const petDemographicsSummary = [
			appointment.speciesName,
			appointment.breedName,
			appointment.petAgeLabel,
		]
			.filter(Boolean)
			.join(" · ");

		const cleanLineId = appointment.ownerLineId?.trim() ?? "";
		const cleanEmail = appointment.ownerEmail?.trim() ?? "";

		return {
			appointmentNumber: appointment.appointmentNumber,
			bookingMeta,
			temperamentMeta,
			petStatusMeta,
			isSameDayAsToday,
			isEditMode,
			dateLabel,
			timeRangeLabel,
			durationMinutes,
			petName: appointment.petName,
			speciesGroup: appointment.speciesGroup,
			petDemographicsSummary,
			hasAbnormalPetStatus: appointment.petStatus !== "ACTIVE",
			ownerName: appointment.ownerName,
			hasValidPhone: appointment.ownerPhone.trim().length > 0,
			formattedPhone: formatPhoneNumber(appointment.ownerPhone),
			hasValidLineId: cleanLineId.length > 0,
			ownerLineId: cleanLineId,
			hasValidEmail: cleanEmail.length > 0,
			ownerEmail: cleanEmail,
			isWalkIn: appointment.source === "WALK_IN",
			priorityLevel: appointment.priorityLevel,
			priorityLabel: getPriorityLabel(appointment.priorityLevel),
			isWaitingResults: appointment.linkedEncounterStatus === "WAITING_RESULTS",
			linkedEncounterNumber: appointment.linkedEncounterNumber,
		};
	}, [appointment, isEditMode, isSameDayAsToday]);

	return {
		hasAppointment: viewModel !== null,
		viewModel,
	};
}
