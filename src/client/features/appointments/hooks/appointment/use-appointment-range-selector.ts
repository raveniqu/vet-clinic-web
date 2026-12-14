import { useAppointmentFilterContext } from "#/client/features/appointments/contexts/appointment/appointment-filter.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";

export function useAppointmentRangeSelector() {
	const { selectItems, selectedRange, setSelectedRange } =
		useAppointmentsHeaderContext();
	const {
		showWeeklyHolidays,
		setShowWeeklyHolidays,
		showScheduleOverlays,
		setShowScheduleOverlays,
		showInactiveAppointments,
		setShowInactiveAppointments,
	} = useAppointmentFilterContext();

	return {
		selectItems,
		selectedRange,
		setSelectedRange,
		showWeeklyHolidays,
		setShowWeeklyHolidays,
		showScheduleOverlays,
		setShowScheduleOverlays,
		showInactiveAppointments,
		setShowInactiveAppointments,
	};
}
