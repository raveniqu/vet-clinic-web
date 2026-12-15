import { useNavigate } from "@tanstack/react-router";
import { useCallback, useMemo, useState } from "react";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import { useTodayAppointmentRowContext } from "#/client/features/appointments/contexts/queue/today-appointment-row.context";
import { isSyntheticMockPet } from "#/client/features/appointments/helpers/mock-patient-guard.helper";
import {
	getAppointmentTypeLabel,
	getBookingChannelLabel,
	getBookingStatusLabel,
	getConfirmationStatusLabel,
} from "#/client/features/appointments/helpers/queue/queue-status.helper";
import {
	formatElapsedDuration,
	formatThaiShortTime,
} from "#/client/features/appointments/helpers/queue/queue-time.helper";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import { useClipboardCopy } from "#/client/shared/hooks/use-clipboard-copy";
import { toast } from "#/client/shared/shadcn/components/ui/toast";
import { useQueueActions, useQueueBoardData } from "./use-queues";

const OVERDUE_GRACE_MINUTES = 15;

export function useQueueTodayAppointmentCard() {
	const navigate = useNavigate();
	const { appointment } = useTodayAppointmentRowContext();
	const { getVetDisplayName, referenceTodayIso, simulatedNowIso } =
		useQueueBoardData();
	const { checkInAppointment, isCheckingIn } = useQueueActions();
	const { openAppointmentDateView } = useAppointmentsHeaderContext();
	const { openAppointmentDetail } = useAppointmentOverlayContext();
	const { openNoShowDialog, openQueueDetail, closeTodaySheet } =
		useQueueOverlayContext();
	const { isCopied, copyValue } = useClipboardCopy<"phone">();

	const [isPendingThisCard, setIsPendingThisCard] = useState(false);

	const canCheckIn =
		appointment.bookingStatus === "PENDING_CONFIRMATION" ||
		appointment.bookingStatus === "CONFIRMED";

	const timingMeta = useMemo(() => {
		const startTimeLabel = formatThaiShortTime(appointment.scheduledStartAt);
		const endTimeLabel = formatThaiShortTime(appointment.scheduledEndAt);

		if (!canCheckIn) {
			return {
				startTimeLabel,
				endTimeLabel,
				isOverdue: false,
				isDueNow: false,
				timeBadgeLabel: null as string | null,
			};
		}

		const nowMs = new Date(simulatedNowIso).getTime();
		const startMs = new Date(appointment.scheduledStartAt).getTime();
		const diffMinutes = Math.round((nowMs - startMs) / 60_000);

		if (!Number.isNaN(diffMinutes) && diffMinutes >= OVERDUE_GRACE_MINUTES) {
			return {
				startTimeLabel,
				endTimeLabel,
				isOverdue: true,
				isDueNow: false,
				timeBadgeLabel: formatElapsedDuration(
					appointment.scheduledStartAt,
					simulatedNowIso,
					"เลย",
				),
			};
		}

		if (!Number.isNaN(diffMinutes) && diffMinutes >= -OVERDUE_GRACE_MINUTES) {
			return {
				startTimeLabel,
				endTimeLabel,
				isOverdue: false,
				isDueNow: true,
				timeBadgeLabel: "ถึงเวลานัด",
			};
		}

		return {
			startTimeLabel,
			endTimeLabel,
			isOverdue: false,
			isDueNow: false,
			timeBadgeLabel: null as string | null,
		};
	}, [
		appointment.scheduledEndAt,
		appointment.scheduledStartAt,
		canCheckIn,
		simulatedNowIso,
	]);

	const handleOneClickCheckIn = useCallback(async () => {
		if (!canCheckIn || isCheckingIn) return;
		setIsPendingThisCard(true);
		try {
			await checkInAppointment({
				appointmentId: appointment.appointmentId,
				priorityLevel: "NORMAL",
				veterinarianId: appointment.veterinarianId,
				notes: null,
			});
		} finally {
			setIsPendingThisCard(false);
		}
	}, [
		appointment.appointmentId,
		appointment.veterinarianId,
		canCheckIn,
		checkInAppointment,
		isCheckingIn,
	]);

	const handleOpenNoShow = useCallback(() => {
		openNoShowDialog(appointment.appointmentId);
	}, [appointment.appointmentId, openNoShowDialog]);

	const handleViewLinkedQueue = useCallback(() => {
		if (appointment.linkedQueueEntryId === null) return;
		closeTodaySheet();
		openQueueDetail(appointment.linkedQueueEntryId);
	}, [appointment.linkedQueueEntryId, closeTodaySheet, openQueueDetail]);

	const handleViewAppointmentDetail = useCallback(() => {
		closeTodaySheet();
		openAppointmentDateView(referenceTodayIso, "day");
		openAppointmentDetail(appointment.appointmentId);
	}, [
		appointment.appointmentId,
		closeTodaySheet,
		openAppointmentDateView,
		openAppointmentDetail,
		referenceTodayIso,
	]);

	const hasKnownPetProfile = Boolean(
		appointment.petId > 0 &&
			!isSyntheticMockPet({
				petId: appointment.petId,
				petCode: appointment.petCode,
			}),
	);

	const handleOpenPetProfile = useCallback(() => {
		if (!hasKnownPetProfile) return;
		closeTodaySheet();
		void navigate({
			to: "/pets/$petId",
			params: { petId: String(appointment.petId) },
		});
	}, [appointment.petId, closeTodaySheet, hasKnownPetProfile, navigate]);

	const handleCopyPhone = useCallback(() => {
		void copyValue("phone", appointment.ownerPhone);
	}, [appointment.ownerPhone, copyValue]);

	const handleCopyAppointmentNumber = useCallback(async () => {
		try {
			await navigator.clipboard.writeText(appointment.appointmentNumber);
			toast.add({
				title: "คัดลอกรหัสนัดหมายแล้ว",
				description: appointment.appointmentNumber,
				type: "success",
			});
		} catch {
			toast.add({
				title: "ไม่สามารถคัดลอกได้อัตโนมัติ",
				description: `รหัสนัดหมาย: ${appointment.appointmentNumber}`,
				type: "warning",
			});
		}
	}, [appointment.appointmentNumber]);

	return {
		appointmentNumber: appointment.appointmentNumber,
		startTimeLabel: timingMeta.startTimeLabel,
		endTimeLabel: timingMeta.endTimeLabel,
		isOverdue: timingMeta.isOverdue,
		isDueNow: timingMeta.isDueNow,
		timeBadgeLabel: timingMeta.timeBadgeLabel,
		petName: appointment.petName,
		hasKnownPetProfile,
		speciesName: appointment.speciesName,
		speciesGroup: appointment.speciesGroup,
		breedName: appointment.breedName,
		ownerName: appointment.ownerName,
		hasValidPhone: appointment.ownerPhone.trim().length > 0,
		formattedPhone: formatPhoneNumber(appointment.ownerPhone),
		isPhoneCopied: isCopied("phone"),
		appointmentTypeLabel: getAppointmentTypeLabel(appointment.appointmentType),
		bookingChannelLabel: getBookingChannelLabel(appointment.bookingChannel),
		badgeMode: canCheckIn ? ("CONFIRMATION" as const) : ("BOOKING" as const),
		bookingStatus: appointment.bookingStatus,
		bookingStatusLabel: getBookingStatusLabel(appointment.bookingStatus),
		confirmationStatus: appointment.confirmationStatus,
		confirmationStatusLabel: getConfirmationStatusLabel(
			appointment.confirmationStatus,
		),
		vetDisplayName: getVetDisplayName(appointment.veterinarianId),
		hasUnassignedVet: appointment.veterinarianId === null,
		appointmentReason: appointment.appointmentReason,
		internalNotes: appointment.internalNotes,
		noShowNotes: appointment.noShowNotes,
		canCheckIn,
		linkedQueueNumber: appointment.linkedQueueNumber,
		isBusy: isPendingThisCard || isCheckingIn,
		handleCopyPhone,
		handleCopyAppointmentNumber,
		handleOneClickCheckIn,
		handleOpenNoShow,
		handleViewLinkedQueue,
		handleViewAppointmentDetail,
		handleOpenPetProfile,
	};
}
