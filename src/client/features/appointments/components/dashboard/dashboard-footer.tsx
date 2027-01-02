import { AppDashboardFooter } from "#/client/shared/components/app-dashboard";
import { AppointmentServiceLegend } from "../footers/appointment-service-legend";

export function DashboardFooter() {
	return (
		<AppDashboardFooter className="flex w-full shrink-0 flex-wrap items-center justify-end gap-2">
			<AppointmentServiceLegend />
		</AppDashboardFooter>
	);
}
