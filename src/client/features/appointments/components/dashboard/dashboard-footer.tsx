import { AppDashboardFooter } from "#/client/shared/components/app-dashboard";
import { AppointmentFilterByVets } from "../footers/appointment-filter-by-vets";
import { AppointmentServiceLegend } from "../footers/appointment-service-legend";

export function DashboardFooter() {
	return (
		<AppDashboardFooter className="flex w-full shrink-0 flex-wrap items-center justify-between gap-2">
			<AppointmentFilterByVets />
			<AppointmentServiceLegend />
		</AppDashboardFooter>
	);
}
