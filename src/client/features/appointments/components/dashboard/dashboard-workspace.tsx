import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { AppDashboardContent } from "#/client/shared/components/app-dashboard";
import { AppointmentContent } from "../appointment/content/appointment-content";
import { AppointmentSidebar } from "../appointment/sidebar/appointment-sidebar";

export function DashboardWorkSpace() {
	const { selectedMode } = useAppointmentsHeaderContext();

	return (
		<>
			{selectedMode === "queue" ? (
				<AppDashboardContent></AppDashboardContent>
			) : null}
			{selectedMode === "appointment" ? (
				<AppDashboardContent className="@container/appointment flex-1 gap-4">
					<div className="col-span-full @3xl/appointment:col-span-4 @6xl/appointment:col-span-3 @[96rem]/appointment:col-span-2">
						<AppointmentSidebar />
					</div>
					<div className="col-span-full @3xl/appointment:col-span-8 @6xl/appointment:col-span-9 @[96rem]/appointment:col-span-10">
						<AppointmentContent />
					</div>
				</AppDashboardContent>
			) : null}
		</>
	);
}
