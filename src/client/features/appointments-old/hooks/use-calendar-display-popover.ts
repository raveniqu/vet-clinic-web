import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { APPOINTMENT_TYPE_LEGEND_ITEMS } from "#/client/features/appointments-old/models/appointments.model";

export function useCalendarDisplayPopover() {
	const {
		showScheduleOverlays,
		setShowScheduleOverlays,
		showInactiveAppointments,
		setShowInactiveAppointments,
	} = useAppointmentsWorkspaceContext();

	const hasCustomDisplayState =
		!showScheduleOverlays || showInactiveAppointments;

	return {
		showScheduleOverlays,
		setShowScheduleOverlays,
		showInactiveAppointments,
		setShowInactiveAppointments,
		hasCustomDisplayState,
		legendItems: APPOINTMENT_TYPE_LEGEND_ITEMS,
	};
}
