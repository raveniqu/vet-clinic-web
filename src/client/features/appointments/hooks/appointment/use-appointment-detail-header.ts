import { useCallback, useMemo } from "react";
import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import { formatThaiTimeRangeFromIsos } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import {
	BOOKING_STATUS_META_MAP,
	getAppointmentTypeVisualMeta,
	getPetStatusBookingMeta,
	PET_TEMPERAMENT_META_MAP,
} from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import {
	formatPhoneNumber,
	formatThaiShortDate,
} from "#/client/shared/helpers/formatters";
import { useClipboardCopy } from "#/client/shared/hooks/use-clipboard-copy";

export function useAppointmentDetailHeader() {
	const { appointment, getVetShortName, isEditMode, isSameDayAsToday } =
		useAppointmentDetailContext();
	const { isCopied, copyValue } = useClipboardCopy<
		"phone" | "lineId" | "email"
	>();

	const handleCopyPhone = useCallback(() => {
		if (!appointment?.ownerPhone) return;
		void copyValue("phone", appointment.ownerPhone);
	}, [appointment?.ownerPhone, copyValue]);

	const handleCopyLineId = useCallback(() => {
		if (!appointment?.ownerLineId) return;
		void copyValue("lineId", appointment.ownerLineId);
	}, [appointment?.ownerLineId, copyValue]);

	const handleCopyEmail = useCallback(() => {
		if (!appointment?.ownerEmail) return;
		void copyValue("email", appointment.ownerEmail);
	}, [appointment?.ownerEmail, copyValue]);

	const viewModel = useMemo(() => {
		if (!appointment) return null;

		const typeMeta = getAppointmentTypeVisualMeta(appointment.appointmentType);
		const bookingMeta = BOOKING_STATUS_META_MAP[appointment.bookingStatus];
		const temperamentMeta =
			PET_TEMPERAMENT_META_MAP[appointment.petTemperament];
		const petStatusMeta = getPetStatusBookingMeta(appointment.petStatus);
		const dateLabel = formatThaiShortDate(appointment.appointmentDate);
		const timeRangeLabel = formatThaiTimeRangeFromIsos(
			appointment.scheduledStartAt,
			appointment.scheduledEndAt,
		);
		const vetShortName = getVetShortName(appointment.veterinarianId);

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
			typeMeta,
			bookingMeta,
			temperamentMeta,
			petStatusMeta,
			isSameDayAsToday,
			isEditMode,
			dateLabel,
			timeRangeLabel,
			vetShortName,
			petName: appointment.petName,
			petCode: appointment.petCode,
			speciesGroup: appointment.speciesGroup,
			petDemographicsSummary,
			hasAbnormalPetStatus: appointment.petStatus !== "ACTIVE",
			ownerName: appointment.ownerName,
			ownerCode: appointment.ownerCode,
			ownerAppointmentConsent: appointment.ownerAppointmentConsent,
			hasValidPhone: appointment.ownerPhone.trim().length > 0,
			formattedPhone: formatPhoneNumber(appointment.ownerPhone),
			hasValidLineId: cleanLineId.length > 0,
			ownerLineId: cleanLineId,
			hasValidEmail: cleanEmail.length > 0,
			ownerEmail: cleanEmail,
			linkedQueueNumber: appointment.linkedQueueNumber,
		};
	}, [appointment, getVetShortName, isEditMode, isSameDayAsToday]);

	return {
		hasAppointment: viewModel !== null,
		viewModel,
		isPhoneCopied: isCopied("phone"),
		isLineIdCopied: isCopied("lineId"),
		isEmailCopied: isCopied("email"),
		handleCopyPhone,
		handleCopyLineId,
		handleCopyEmail,
	};
}
