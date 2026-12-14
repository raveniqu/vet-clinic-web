import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { AppDashboardFooter } from "#/client/shared/components/app-dashboard";
import { AppointmentFilterByVets } from "../appointment/footers/appointment-filter-by-vets";
import { AppointmentServiceLegend } from "../appointment/footers/appointment-service-legend";

export function DashboardFooter() {
	const { selectedMode } = useAppointmentsHeaderContext();
	return (
		<>
			{selectedMode === "appointment" ? (
				<AppDashboardFooter className="flex w-full shrink-0 flex-wrap items-center justify-between gap-2">
					<AppointmentFilterByVets />
					<AppointmentServiceLegend />
				</AppDashboardFooter>
			) : null}
		</>
	);
}
