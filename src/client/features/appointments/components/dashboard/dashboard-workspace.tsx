import { useAppointmentHeaderContext } from "#/client/features/appointments-new/contexts/dashboard-header.context";
import { AppDashboardContent } from "#/client/shared/components/app-dashboard";

export function DashboardWorkSpace() {
	const { selectedMode } = useAppointmentHeaderContext();
	return (
		<>
			{selectedMode === "appointment" ? (
				<AppDashboardContent></AppDashboardContent>
			) : null}
			{selectedMode === "queue" ? (
				<AppDashboardContent></AppDashboardContent>
			) : null}
		</>
	);
}
