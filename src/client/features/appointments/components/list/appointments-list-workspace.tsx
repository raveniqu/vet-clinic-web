import { AppointmentsListProvider } from "#/client/features/appointments/contexts/appointments-list.context";
import { AppointmentsListToolbar } from "./appointments-list-toolbar";
import { AppointmentsMobileView } from "./appointments-mobile-view";
import { AppointmentsTableView } from "./appointments-table-view";

export function AppointmentsListWorkspace() {
	return (
		<AppointmentsListProvider>
			<div className="flex flex-col gap-6">
				<AppointmentsListToolbar />

				<div className="hidden lg:block">
					<AppointmentsTableView />
				</div>

				<div className="lg:hidden">
					<AppointmentsMobileView />
				</div>
			</div>
		</AppointmentsListProvider>
	);
}
