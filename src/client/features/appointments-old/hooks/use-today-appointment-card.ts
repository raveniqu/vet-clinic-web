import { useNavigate } from "@tanstack/react-router";
import { useCallback, useMemo } from "react";
import { useQueueBoardContext } from "#/client/features/appointments-old/contexts/queue-board.context";
import { useTodayAppointmentRowContext } from "#/client/features/appointments-old/contexts/today-appointment-row.context";
import {
	formatElapsedDuration,
	formatThaiShortTime,
	getAppointmentTypeLabel,
	getBookingChannelLabel,
	getBookingStatusLabel,
	getConfirmationStatusLabel,
} from "#/client/features/appointments-old/models/queue.helpers";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import { useClipboardCopy } from "#/client/shared/hooks/use-clipboard-copy";
import { toast } from "#/client/shared/shadcn/components/ui/toast";

const OVERDUE_GRACE_MINUTES = 15;

export function useTodayAppointmentCard() {
	const navigate = useNavigate();
	const appointment = useTodayAppointmentRowContext();
	const {
		queueEntries,
		simulatedNowIso,
		checkInAppointment,
		requestMarkNoShow,
		getVetDisplayName,
		setIsAppointmentsSheetOpen,
		openDetailSheet,
	} = useQueueBoardContext();

	const { copyValue, isCopied } = useClipboardCopy<"phone" | "code">();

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
				timeBadgeLabel: `เลย ${formatElapsedDuration(
					appointment.scheduledStartAt,
					simulatedNowIso,
				)}`,
			};
		}

		if (!Number.isNaN(diffMinutes) && diffMinutes >= -15) {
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

	const linkedQueueEntry = useMemo(
		() =>
			appointment.linkedQueueEntryId === null
				? null
				: (queueEntries.find(
						(item) => item.queueEntryId === appointment.linkedQueueEntryId,
					) ?? null),
		[appointment.linkedQueueEntryId, queueEntries],
	);

	const handleCheckIn = useCallback(() => {
		checkInAppointment(appointment.appointmentId);
	}, [appointment.appointmentId, checkInAppointment]);

	const handleMarkNoShow = useCallback(() => {
		requestMarkNoShow(appointment.appointmentId);
	}, [appointment.appointmentId, requestMarkNoShow]);

	const handleInspectLinkedQueue = useCallback(() => {
		if (!linkedQueueEntry) return;
		setIsAppointmentsSheetOpen(false);
		openDetailSheet(linkedQueueEntry.queueEntryId);
	}, [linkedQueueEntry, openDetailSheet, setIsAppointmentsSheetOpen]);

	const handleOpenPetProfile = useCallback(() => {
		setIsAppointmentsSheetOpen(false);
		void navigate({
			to: "/pets/$petId",
			params: { petId: String(appointment.petId) },
		});
	}, [appointment.petId, navigate, setIsAppointmentsSheetOpen]);

	const handleCopyPhone = useCallback(() => {
		void copyValue("phone", appointment.ownerContact);
	}, [appointment.ownerContact, copyValue]);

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
		appointmentId: appointment.appointmentId,
		appointmentNumber: appointment.appointmentNumber,
		startTimeLabel: timingMeta.startTimeLabel,
		endTimeLabel: timingMeta.endTimeLabel,
		isOverdue: timingMeta.isOverdue,
		isDueNow: timingMeta.isDueNow,
		timeBadgeLabel: timingMeta.timeBadgeLabel,
		petId: appointment.petId,
		petName: appointment.petName,
		speciesName: appointment.speciesName,
		speciesGroup: appointment.speciesGroup,
		breedName: appointment.breedName,
		ownerName: appointment.ownerName,
		formattedPhone: formatPhoneNumber(appointment.ownerContact),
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
		linkedQueueNumber: linkedQueueEntry?.queueNumber ?? null,
		handleCheckIn,
		handleMarkNoShow,
		handleInspectLinkedQueue,
		handleOpenPetProfile,
		handleCopyPhone,
		handleCopyAppointmentNumber,
	};
}
