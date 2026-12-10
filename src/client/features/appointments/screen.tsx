import { AppDashboardRoot } from "#/client/shared/components/app-dashboard";
import { DashboardHeader } from "./components/dashboard/dashboard-header";
import { DashboardWorkSpace } from "./components/dashboard/dashboard-workspace";
import { AppointmentHeaderProvider } from "./contexts/appointment-header.context";

export function AppointmentsScreen() {
	return (
		<AppointmentHeaderProvider>
			<AppDashboardRoot className="max-w-full">
				<DashboardHeader />
				<DashboardWorkSpace />
			</AppDashboardRoot>
		</AppointmentHeaderProvider>
	);
}
