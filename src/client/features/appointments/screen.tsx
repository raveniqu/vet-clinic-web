import { AppDashboardRoot } from "#/client/shared/components/app-dashboard";
import { DashboardHeader } from "./components/dashboard/dashboard-header";
import { DashboardWorkSpace } from "./components/dashboard/dashboard-workspace";
import { AppointmentsHeaderProvider } from "./contexts/appointments-header.context";

export function AppointmentsScreen() {
	return (
		<AppointmentsHeaderProvider>
			<AppDashboardRoot className="max-w-full lg:px-4 lg:pt-3.25">
				<DashboardHeader />
				<DashboardWorkSpace />
			</AppDashboardRoot>
		</AppointmentsHeaderProvider>
	);
}
