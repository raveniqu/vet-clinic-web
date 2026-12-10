import { useCallback, useEffect, useMemo, useState } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";

export function useNoShowDialog() {
	const { appointments, markNoShow } = useAppointmentsWorkspaceContext();
	const { pendingNoShowAppointmentId, closeNoShowDialog } =
		useAppointmentsOverlaysContext();

	const appointment = useMemo(
		() =>
			pendingNoShowAppointmentId !== null
				? (appointments.find(
						(item) => item.appointmentId === pendingNoShowAppointmentId,
					) ?? null)
				: null,
		[appointments, pendingNoShowAppointmentId],
	);

	const [noShowNotes, setNoShowNotes] = useState("");

	useEffect(() => {
		if (appointment) {
			setNoShowNotes("");
		}
	}, [appointment]);

	const handleConfirm = useCallback(() => {
		if (!appointment) return;
		markNoShow({
			appointmentId: appointment.appointmentId,
			noShowNotes: noShowNotes.trim() || null,
		});
		closeNoShowDialog();
	}, [appointment, closeNoShowDialog, markNoShow, noShowNotes]);

	return {
		isOpen: appointment !== null,
		appointment,
		closeDialog: closeNoShowDialog,
		noShowNotes,
		setNoShowNotes,
		handleConfirm,
	};
}
