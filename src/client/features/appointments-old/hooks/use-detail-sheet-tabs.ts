import { useMemo } from "react";
import { useAppointmentDetailTabContext } from "#/client/features/appointments-old/contexts/appointment-detail-tab.context";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { getAllowedAppointmentActions } from "#/client/features/appointments-old/models/appointment-transitions.helpers";

export function useDetailSheetTabs() {
	const { appointments, getRemindersForAppointment } =
		useAppointmentsWorkspaceContext();
	const { activeOverlay } = useAppointmentsOverlaysContext();
	const { activeTab, handleTabChange } = useAppointmentDetailTabContext();

	const appointment = useMemo(() => {
		if (activeOverlay?.kind !== "DETAIL") return null;
		return (
			appointments.find(
				(item) => item.appointmentId === activeOverlay.appointmentId,
			) ?? null
		);
	}, [activeOverlay, appointments]);

	const canReschedule = appointment
		? getAllowedAppointmentActions(appointment).canReschedule
		: false;

	const reminderCount = useMemo(
		() =>
			appointment
				? getRemindersForAppointment(appointment.appointmentId).length
				: 0,
		[appointment, getRemindersForAppointment],
	);

	return {
		hasAppointment: appointment !== null,
		activeTab,
		handleTabChange,
		canReschedule,
		reminderCount,
	};
}
