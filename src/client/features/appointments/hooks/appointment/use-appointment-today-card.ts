import { useNavigate } from "@tanstack/react-router";
import { useCallback, useMemo } from "react";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import { useTodayAppointmentRowContext } from "#/client/features/appointments/contexts/appointment/today-appointment-row.context";
import { formatThaiTimeRangeFromIsos } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import { isSyntheticMockPet } from "#/client/shared/helpers/mock-patient-guard.helper";
import {
	BOOKING_STATUS_META_MAP,
	CONFIRMATION_STATUS_META_MAP,
	getAppointmentTypeLabel,
	getBookingChannelLabel,
	getPriorityLabel,
} from "#/client/shared/helpers/reception-display.helper";
import { useClipboardCopy } from "#/client/shared/hooks/use-clipboard-copy";
import { useAppointmentActions } from "./use-appointments";

export function useAppointmentTodayCard() {
	const navigate = useNavigate();
	const appointment = useTodayAppointmentRowContext();
	const { closeTodaySheet, openAppointmentDetail } =
		useAppointmentOverlayContext();
	const { startAppointmentService, isStartingService } =
		useAppointmentActions();
	const { isCopied, copyValue } = useClipboardCopy<"phone" | "aptNumber">();

	const timeRangeLabel = useMemo(
		() =>
			formatThaiTimeRangeFromIsos(
				appointment.scheduledStartAt,
				appointment.scheduledEndAt,
			),
		[appointment.scheduledEndAt, appointment.scheduledStartAt],
	);

	const canStartService =
		appointment.bookingStatus === "PENDING_CONFIRMATION" ||
		appointment.bookingStatus === "CONFIRMED";
	const isOverdue = useMemo(() => {
		if (!canStartService) return false;
		return Date.parse(appointment.scheduledStartAt) < Date.now();
	}, [appointment.scheduledStartAt, canStartService]);

	const handleCopyPhone = useCallback(() => {
		if (!appointment.ownerPhone.trim()) return;
		void copyValue("phone", appointment.ownerPhone);
	}, [appointment.ownerPhone, copyValue]);

	const handleCopyAppointmentNumber = useCallback(() => {
		void copyValue("aptNumber", appointment.appointmentNumber);
	}, [appointment.appointmentNumber, copyValue]);

	const handleViewAppointmentDetail = useCallback(() => {
		closeTodaySheet();
		openAppointmentDetail(appointment.appointmentId);
	}, [appointment.appointmentId, closeTodaySheet, openAppointmentDetail]);

	const handleOpenNoShow = useCallback(() => {
		closeTodaySheet();
		openAppointmentDetail(appointment.appointmentId, {
			initialDialog: "no-show",
		});
	}, [appointment.appointmentId, closeTodaySheet, openAppointmentDetail]);

	const handleStartService = useCallback(async () => {
		if (!canStartService || isStartingService) return;
		const result = await startAppointmentService({
			appointmentId: appointment.appointmentId,
		});
		closeTodaySheet();
		openAppointmentDetail(result.appointment.appointmentId);
	}, [
		appointment.appointmentId,
		canStartService,
		closeTodaySheet,
		isStartingService,
		openAppointmentDetail,
		startAppointmentService,
	]);

	const handleOpenEncounter = useCallback(() => {
		if (!appointment.linkedEncounterId) return;
		closeTodaySheet();
		void navigate({
			to: "/encounters/$encounterId",
			params: { encounterId: String(appointment.linkedEncounterId) },
		});
	}, [appointment.linkedEncounterId, closeTodaySheet, navigate]);

	const handleOpenPetProfile = useCallback(() => {
		closeTodaySheet();
		void navigate({
			to: "/pets/$petId",
			params: { petId: String(appointment.petId) },
		});
	}, [appointment.petId, closeTodaySheet, navigate]);

	const bookingMeta = BOOKING_STATUS_META_MAP[appointment.bookingStatus];
	const confirmationMeta =
		CONFIRMATION_STATUS_META_MAP[appointment.confirmationStatus];

	return {
		appointmentNumber: appointment.appointmentNumber,
		timeRangeLabel,
		isOverdue,
		petName: appointment.petName,
		hasKnownPetProfile: !isSyntheticMockPet({
			petId: appointment.petId,
			petCode: appointment.petCode,
		}),
		speciesName: appointment.speciesName,
		speciesGroup: appointment.speciesGroup,
		breedName: appointment.breedName,
		ownerName: appointment.ownerName,
		hasValidPhone: appointment.ownerPhone.trim().length > 0,
		formattedPhone: formatPhoneNumber(appointment.ownerPhone),
		isPhoneCopied: isCopied("phone"),
		appointmentTypeLabel: getAppointmentTypeLabel(appointment.appointmentType),
		bookingChannelLabel: getBookingChannelLabel(appointment.bookingChannel),
		isWalkIn: appointment.source === "WALK_IN",
		priorityLevel: appointment.priorityLevel,
		priorityLabel: getPriorityLabel(appointment.priorityLevel),
		isWaitingResults: appointment.linkedEncounterStatus === "WAITING_RESULTS",
		badgeMode: canStartService
			? ("CONFIRMATION" as const)
			: ("BOOKING" as const),
		bookingMeta,
		confirmationMeta,
		appointmentReason: appointment.appointmentReason,
		internalNotes: appointment.internalNotes,
		noShowNotes: appointment.noShowNotes,
		canStartService,
		linkedEncounterId: appointment.linkedEncounterId,
		linkedEncounterNumber: appointment.linkedEncounterNumber,
		isBusy: isStartingService,
		handleCopyPhone,
		handleCopyAppointmentNumber,
		handleStartService,
		handleOpenNoShow,
		handleOpenEncounter,
		handleViewAppointmentDetail,
		handleOpenPetProfile,
	};
}
