import { AppDashboardRoot } from "#/client/shared/components/app-dashboard";
import { DashboardFooter } from "./components/dashboard/dashboard-footer";
import { DashboardHeader } from "./components/dashboard/dashboard-header";
import { DashboardWorkSpace } from "./components/dashboard/dashboard-workspace";
import { AppointmentsHeaderProvider } from "./contexts/appointments-header.context";
import { QueueFilterProvider } from "./contexts/queue/queue-filter.context";
import { QueueOverlayProvider } from "./contexts/queue/queue-overlay.context";

export function AppointmentsScreen() {
	return (
		<AppointmentsHeaderProvider>
			<QueueOverlayProvider>
				<QueueFilterProvider>
					<AppDashboardRoot className="max-w-full lg:px-4 lg:pt-3.5">
						<DashboardHeader />
						<DashboardWorkSpace />
						<DashboardFooter />
					</AppDashboardRoot>
				</QueueFilterProvider>
			</QueueOverlayProvider>
		</AppointmentsHeaderProvider>
	);
}
