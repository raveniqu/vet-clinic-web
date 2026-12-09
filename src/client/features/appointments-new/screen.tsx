import { AppDashboardRoot } from "#/client/shared/components/app-dashboard";
import { DashboardHeader } from "./components/dashboard/header";
import { DashboardWorkSpace } from "./components/dashboard/workspace";

export function AppointmentsScreen() {
	return (
		<AppDashboardRoot className="max-w-full">
			<DashboardHeader />
			<DashboardWorkSpace />
		</AppDashboardRoot>
	);
}
