import { AppDashboardRoot } from "#/client/shared/components/app-dashboard";
import { DashboardFooter } from "./components/dashboard/dashboard-footer";
import { DashboardHeader } from "./components/dashboard/dashboard-header";
import { DashboardWorkSpace } from "./components/dashboard/dashboard-workspace";
import { AppointmentFilterProvider } from "./contexts/appointment/appointment-filter.context";
import { AppointmentNewSheetProvider } from "./contexts/appointment/appointment-new-sheet.context";
import { AppointmentOverlayProvider } from "./contexts/appointment/appointment-overlay.context";
import { AppointmentsHeaderProvider } from "./contexts/appointments-header.context";
import { QueueFilterProvider } from "./contexts/queue/queue-filter.context";
import { QueueOverlayProvider } from "./contexts/queue/queue-overlay.context";

export function AppointmentsScreen() {
	return (
		<AppointmentsHeaderProvider>
			<AppointmentNewSheetProvider>
				<AppointmentOverlayProvider>
					<AppointmentFilterProvider>
						<QueueOverlayProvider>
							<QueueFilterProvider>
								<div className="@container/appointments flex min-h-0 w-full flex-1 flex-col">
									<AppDashboardRoot className="max-w-full lg:px-4 lg:pt-3.5 @4xl/appointments:has-data-[slot=appointment-workspace]:h-svh @4xl/appointments:has-data-[slot=appointment-workspace]:min-h-0 @4xl/appointments:has-data-[slot=appointment-workspace]:flex-none @4xl/appointments:has-data-[slot=appointment-workspace]:overflow-hidden">
										<DashboardHeader />
										<DashboardWorkSpace />
										<DashboardFooter />
									</AppDashboardRoot>
								</div>
							</QueueFilterProvider>
						</QueueOverlayProvider>
					</AppointmentFilterProvider>
				</AppointmentOverlayProvider>
			</AppointmentNewSheetProvider>
		</AppointmentsHeaderProvider>
	);
}
