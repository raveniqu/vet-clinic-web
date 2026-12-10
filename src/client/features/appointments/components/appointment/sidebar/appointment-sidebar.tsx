import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { AppointmentImpactBanner } from "./appointment-impact-banner";
import { AppointmentMiniCalendar } from "./appointment-mini-calendar";
import { AppointmentSchedule } from "./appointment-schedule";

export function AppointmentSidebar() {
	const { selectedRange } = useAppointmentsHeaderContext();

	return (
		<div className="flex flex-col gap-4 xl:gap-6">
			{selectedRange === "day" ? (
				<>
					<AppointmentImpactBanner />
					<AppointmentMiniCalendar />
				</>
			) : null}
			{selectedRange === "month" ? <AppointmentSchedule /> : null}
		</div>
	);
}
