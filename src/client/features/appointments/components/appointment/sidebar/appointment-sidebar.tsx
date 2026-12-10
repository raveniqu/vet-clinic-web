import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { AppointmentMiniCalendar } from "./appointment-mini-calendar";
import { AppointmentSchedule } from "./appointment-schedule";

export function AppointmentSidebar() {
	const { selectedRange } = useAppointmentsHeaderContext();

	return (
		<div className="flex flex-col gap-2">
			{selectedRange === "day" ? (
				<AppointmentMiniCalendar />
			) : (
				<AppointmentSchedule />
			)}
		</div>
	);
}
