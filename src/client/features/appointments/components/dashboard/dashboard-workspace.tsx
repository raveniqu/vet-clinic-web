import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { AppDashboardContent } from "#/client/shared/components/app-dashboard";

export function DashboardWorkSpace() {
	const { selectedMode } = useAppointmentsHeaderContext();
	return (
		<>
			{selectedMode === "queue" ? (
				<AppDashboardContent></AppDashboardContent>
			) : null}
			{selectedMode === "appointment" ? (
				<AppDashboardContent></AppDashboardContent>
			) : null}
		</>
	);
}
