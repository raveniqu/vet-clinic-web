import { useCallback, useMemo } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import {
	getAppointmentTypeLabel,
	getCancellationTypeLabel,
	getTemperamentCautionLabel,
} from "#/client/features/appointments-old/models/appointment-transitions.helpers";
import { APPOINTMENT_TYPE_VISUAL_MAP } from "#/client/features/appointments-old/models/appointments.model";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import { useClipboardCopy } from "#/client/shared/hooks/use-clipboard-copy";

export function useDetailOverviewTab() {
	const { appointments, getVetDisplayName } = useAppointmentsWorkspaceContext();
	const { activeOverlay, openDetailSheet } = useAppointmentsOverlaysContext();
	const { copyValue, isCopied } = useClipboardCopy<"owner-phone">();

	const appointment = useMemo(() => {
		if (activeOverlay?.kind !== "DETAIL") return null;
		return (
			appointments.find(
				(item) => item.appointmentId === activeOverlay.appointmentId,
			) ?? null
		);
	}, [activeOverlay, appointments]);

	const handleCopyOwnerPhone = useCallback(() => {
		if (!appointment?.ownerPhone) return;
		void copyValue("owner-phone", appointment.ownerPhone);
	}, [appointment?.ownerPhone, copyValue]);

	return {
		appointment,
		typeLabel: appointment
			? getAppointmentTypeLabel(appointment.appointmentType)
			: "",
		typeMeta: appointment
			? APPOINTMENT_TYPE_VISUAL_MAP[appointment.appointmentType]
			: null,
		vetDisplayName: appointment
			? getVetDisplayName(appointment.veterinarianId)
			: "",
		formattedPhone: appointment
			? formatPhoneNumber(appointment.ownerPhone)
			: "",
		isPhoneCopied: isCopied("owner-phone"),
		handleCopyOwnerPhone,
		temperamentCaution: appointment
			? getTemperamentCautionLabel(appointment.petTemperament)
			: null,
		cancellationTypeLabel: appointment?.cancellationType
			? getCancellationTypeLabel(appointment.cancellationType)
			: null,
		openLinkedAppointment: openDetailSheet,
	};
}
