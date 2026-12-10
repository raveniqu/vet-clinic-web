import { useCallback, useMemo, useState } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { useImpactedAppointmentRowContext } from "#/client/features/appointments-old/contexts/impacted-appointment-row.context";
import {
	getAppointmentTypeLabel,
	getBookingStatusMeta,
} from "#/client/features/appointments-old/models/appointment-transitions.helpers";
import { formatThaiTimeRange } from "#/client/features/appointments-old/models/queue.helpers";
import {
	formatPhoneNumber,
	formatThaiShortDate,
} from "#/client/shared/helpers/formatters";
import { useClipboardCopy } from "#/client/shared/hooks/use-clipboard-copy";

export function useImpactedAppointmentCard() {
	const item = useImpactedAppointmentRowContext();
	const { todayIso, getVetDisplayName, reassignAppointmentVet } =
		useAppointmentsWorkspaceContext();
	const { openDetailSheet, openCancelDialog } =
		useAppointmentsOverlaysContext();
	const { copyValue, isCopied } = useClipboardCopy<"phone">();

	const { appointment } = item;

	const firstReplacementId =
		item.availableReplacementVets[0]?.veterinarianId ?? null;
	const [prevAppointmentKey, setPrevAppointmentKey] = useState<string>("");
	const [selectedVetId, setSelectedVetId] = useState<string>(
		firstReplacementId !== null ? String(firstReplacementId) : "",
	);
	const [isReassigning, setIsReassigning] = useState(false);

	const currentKey = `${appointment.appointmentId}:${appointment.veterinarianId ?? "none"}:${firstReplacementId ?? "none"}`;
	if (prevAppointmentKey !== currentKey) {
		setPrevAppointmentKey(currentKey);
		setSelectedVetId(
			firstReplacementId !== null ? String(firstReplacementId) : "",
		);
	}

	const replacementVetOptions = useMemo(
		() =>
			item.availableReplacementVets.map((vet) => ({
				value: String(vet.veterinarianId),
				label: `${vet.fullName} (${vet.specialty})`,
			})),
		[item.availableReplacementVets],
	);

	const dateLabel =
		appointment.appointmentDate === todayIso
			? `วันนี้ (${formatThaiShortDate(appointment.appointmentDate)})`
			: formatThaiShortDate(appointment.appointmentDate);

	const timeRangeLabel = formatThaiTimeRange(
		appointment.scheduledStartAt,
		appointment.scheduledEndAt,
	);

	const handleReassignVet = useCallback(async () => {
		if (!selectedVetId) return;
		const nextVetId = Number(selectedVetId);
		if (!Number.isFinite(nextVetId)) return;

		setIsReassigning(true);
		try {
			const hasConsent = appointment.ownerAppointmentConsent;
			await reassignAppointmentVet({
				appointmentId: appointment.appointmentId,
				newVeterinarianId: nextVetId,
				reason: item.conflictTitle,
				sendNoticeIfConsented: hasConsent,
				noticeChannel: hasConsent
					? appointment.ownerLineId
						? "LINE_OA"
						: "SMS"
					: "PHONE",
			});
		} finally {
			setIsReassigning(false);
		}
	}, [
		appointment.appointmentId,
		appointment.ownerAppointmentConsent,
		appointment.ownerLineId,
		item.conflictTitle,
		reassignAppointmentVet,
		selectedVetId,
	]);

	const handleOpenReschedule = useCallback(() => {
		openDetailSheet(appointment.appointmentId, "reschedule");
	}, [appointment.appointmentId, openDetailSheet]);

	const handleOpenOverview = useCallback(() => {
		openDetailSheet(appointment.appointmentId, "overview");
	}, [appointment.appointmentId, openDetailSheet]);

	const handleOpenCancel = useCallback(() => {
		openCancelDialog(appointment.appointmentId, {
			cancellationType: item.suggestedCancellationType,
			cancellationReason: item.defaultCancelReason,
		});
	}, [
		appointment.appointmentId,
		item.defaultCancelReason,
		item.suggestedCancellationType,
		openCancelDialog,
	]);

	const handleCopyPhone = useCallback(() => {
		void copyValue("phone", appointment.ownerPhone);
	}, [appointment.ownerPhone, copyValue]);

	return {
		appointmentId: appointment.appointmentId,
		appointmentNumber: appointment.appointmentNumber,
		speciesGroup: appointment.speciesGroup,
		petName: appointment.petName,
		petCode: appointment.petCode,
		speciesBreedLabel: `${appointment.speciesName} · ${appointment.breedName}`,
		ownerName: appointment.ownerName,
		formattedPhone: formatPhoneNumber(appointment.ownerPhone),
		isPhoneCopied: isCopied("phone"),
		hasPdpaConsent: appointment.ownerAppointmentConsent,
		dateLabel,
		timeRangeLabel,
		appointmentTypeLabel: getAppointmentTypeLabel(appointment.appointmentType),
		appointmentReason: appointment.appointmentReason,
		bookingStatusMeta: getBookingStatusMeta(appointment.bookingStatus),
		currentVetName: getVetDisplayName(appointment.veterinarianId),
		impactKind: item.impactKind,
		conflictTitle: item.conflictTitle,
		conflictReason: item.conflictReason,
		canReassignVet: replacementVetOptions.length > 0,
		replacementVetOptions,
		selectedVetId,
		setSelectedVetId: (value: string | null) => {
			if (value) setSelectedVetId(value);
		},
		isReassigning,
		handleReassignVet,
		handleOpenReschedule,
		handleOpenOverview,
		handleOpenCancel,
		handleCopyPhone,
	};
}
