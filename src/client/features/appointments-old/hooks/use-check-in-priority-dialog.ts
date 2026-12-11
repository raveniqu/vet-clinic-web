import { useCallback, useEffect, useMemo, useState } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { getPriorityLevelLabel } from "#/client/features/appointments-old/models/appointment-transitions.helpers";
import type { QueuePriorityLevelDto } from "#/shared/schemas/appointments-old.schema";

const PRIORITY_LEVELS: readonly QueuePriorityLevelDto[] = [
	"NORMAL",
	"URGENT",
	"EMERGENCY",
];

export function useCheckInPriorityDialog() {
	const { appointments, checkInAppointment, getVetDisplayName } =
		useAppointmentsWorkspaceContext();
	const { pendingCheckInAppointmentId, closeCheckInDialog } =
		useAppointmentsOverlaysContext();

	const appointment = useMemo(
		() =>
			pendingCheckInAppointmentId !== null
				? (appointments.find(
						(item) => item.appointmentId === pendingCheckInAppointmentId,
					) ?? null)
				: null,
		[appointments, pendingCheckInAppointmentId],
	);

	const [priorityLevel, setPriorityLevel] =
		useState<QueuePriorityLevelDto>("NORMAL");
	const [notes, setNotes] = useState("");

	useEffect(() => {
		if (appointment) {
			setPriorityLevel("NORMAL");
			setNotes("");
		}
	}, [appointment]);

	const priorityOptions = useMemo(
		() =>
			PRIORITY_LEVELS.map((level) => ({
				value: level,
				label: getPriorityLevelLabel(level),
			})),
		[],
	);

	const handleConfirm = useCallback(() => {
		if (!appointment) return;
		checkInAppointment({
			appointmentId: appointment.appointmentId,
			priorityLevel,
			notes: notes.trim() || null,
		});
		closeCheckInDialog();
	}, [
		appointment,
		checkInAppointment,
		closeCheckInDialog,
		notes,
		priorityLevel,
	]);

	return {
		isOpen: appointment !== null,
		appointment,
		vetName: appointment ? getVetDisplayName(appointment.veterinarianId) : "",
		closeDialog: closeCheckInDialog,
		priorityLevel,
		priorityOptions,
		handlePriorityChange: (values: string[]) => {
			const next = values[0];
			if (next === "NORMAL" || next === "URGENT" || next === "EMERGENCY") {
				setPriorityLevel(next);
			}
		},
		notes,
		setNotes,
		handleConfirm,
	};
}
