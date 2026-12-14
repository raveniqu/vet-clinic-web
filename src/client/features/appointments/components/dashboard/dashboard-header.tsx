import { AppSidebarTrigger } from "#/client/core/components/app-sidebar/app-sidebar-trigger";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { AppDashboardHeader } from "#/client/shared/components/app-dashboard";
import { useSidebar } from "#/client/shared/shadcn/components/ui/sidebar";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { DashboardHeaderModeAppointment } from "./dashboard-header-mode-appointment";
import { DashboardHeaderModeQueue } from "./dashboard-header-mode-queue";
import { DashboardHeaderTabs } from "./dashboard-header-tabs";

export function DashboardHeader() {
	const isMobile = useIsMobile();
	const { open: isSidebarOpen } = useSidebar();
	const { selectedMode } = useAppointmentsHeaderContext();

	return (
		<AppDashboardHeader className="shrink-0 flex-row gap-2 md:gap-4">
			{isMobile ? (
				<AppSidebarTrigger />
			) : isSidebarOpen ? (
				<AppSidebarTrigger />
			) : null}
			{selectedMode === "queue" ? <DashboardHeaderModeQueue /> : null}

			{selectedMode === "appointment" ? (
				<DashboardHeaderModeAppointment />
			) : null}
			<DashboardHeaderTabs />
		</AppDashboardHeader>
	);
}
